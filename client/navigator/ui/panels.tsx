import { editor } from "@silverbulletmd/silverbullet/syscalls";
import { useLayoutEffect, useRef } from "preact/hooks";
import {
  clampDockSize,
  MIN_DOCK_SIZE,
} from "../../../plug-api/ui/dock_size.ts";
import { ResizeHandle } from "../../../plug-api/ui/resize_handle.tsx";
import type { Client } from "../../client.ts";
import { t, useLocale } from "../../i18n/index.ts";
import { isNarrowScreen } from "../../lib/mobile.ts";
import { hide, resizeColumn, resizeSplit } from "../navigator.ts";
import type { DockSide, WindowDock } from "../types.ts";
import { currentPreview } from "../views/revision_preview.ts";
import { NavErrorBoundary } from "./components/nav_error_boundary.tsx";
import { NavRoot } from "./components/nav_root.tsx";
import { useColumnWidth, useSplitHeight } from "./dock_layout_store.ts";
import type { NavSlotState } from "./slots.ts";

/** A docked navigator panel, or nothing when the slot is empty. */
export function NavigatorDock({
  slot,
  state,
  client,
  hideOuterResizer = false,
}: {
  slot: WindowDock;
  state?: NavSlotState;
  client: Client;
  hideOuterResizer?: boolean;
}) {
  if (!state) return null;
  return (
    <NavErrorBoundary slot={slot}>
      <NavRoot
        slot={slot}
        client={client}
        activation={state.activation}
        mode={hideOuterResizer ? undefined : state.mode}
        hideOuterResizer={hideOuterResizer}
      />
    </NavErrorBoundary>
  );
}

/** A sidebar column holding an optional top slot and optional bottom split slot. */
export function NavigatorColumn({
  side,
  topState,
  bottomState,
  client,
}: {
  side: DockSide;
  topState?: NavSlotState;
  bottomState?: NavSlotState;
  client: Client;
}) {
  useLocale();
  const columnRef = useRef<HTMLDivElement>(null);
  const bottomPaneRef = useRef<HTMLDivElement>(null);
  const colWidth = useColumnWidth(side);
  const splitHeight = useSplitHeight(side);
  const mobile = isNarrowScreen();

  if (!topState && !bottomState) return null;

  const topSlot: WindowDock = side;
  const bottomSlot: WindowDock = side === "lhs" ? "lhs-bottom" : "rhs-bottom";

  if (mobile) {
    if (topState) {
      return (
        <NavigatorDock slot={topSlot} state={topState} client={client} />
      );
    }
    return (
      <NavigatorDock slot={bottomSlot} state={bottomState} client={client} />
    );
  }

  const hasBoth = !!topState && !!bottomState;
  const colFlex = colWidth
    ? `0 0 ${clampDockSize(side, colWidth)}px`
    : (topState?.mode ?? bottomState?.mode);

  return (
    <div
      ref={columnRef}
      className={
        `sb-nav-column sb-nav-column-${side}` +
        (hasBoth ? " sb-nav-column-split" : "")
      }
      data-side={side}
      style={colFlex === undefined ? undefined : { flex: colFlex }}
    >
      {topState && (
        <div
          className="sb-nav-pane sb-nav-pane-top"
          style={{ flex: "1 1 0" }}
        >
          <NavigatorDock
            slot={topSlot}
            state={topState}
            client={client}
            hideOuterResizer
          />
        </div>
      )}
      {hasBoth && (
        <ResizeHandle
          className="sb-resizer-split"
          axis="y"
          direction={-1}
          label={t("nav.resizeSplit")}
          size={() =>
            bottomPaneRef.current?.getBoundingClientRect().height ?? splitHeight
          }
          onResize={(px, commit) => {
            const containerHeight =
              columnRef.current?.getBoundingClientRect().height ?? 800;
            void resizeSplit(side, px, containerHeight, commit);
          }}
        />
      )}
      {bottomState && (
        <div
          ref={bottomPaneRef}
          className="sb-nav-pane sb-nav-pane-bottom"
          style={
            hasBoth ? { flex: `0 0 ${splitHeight}px` } : { flex: "1 1 0" }
          }
        >
          <NavigatorDock
            slot={bottomSlot}
            state={bottomState}
            client={client}
            hideOuterResizer
          />
        </div>
      )}
      <ResizeHandle
        className={`sb-resizer-${side}`}
        axis="x"
        direction={side === "lhs" ? 1 : -1}
        size={() =>
          columnRef.current?.getBoundingClientRect().width ??
          colWidth ??
          MIN_DOCK_SIZE
        }
        onResize={(px, commit) => {
          void resizeColumn(side, clampDockSize(side, px), commit);
        }}
      />
    </div>
  );
}

/** The modal navigator panel: a centered box over a full-screen backdrop. */
export function NavigatorModal({
  state,
  client,
}: {
  state?: NavSlotState;
  client: Client;
}) {
  const token = state?.activation.token;

  useLayoutEffect(() => {
    if (token === undefined) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape") return;
      if (currentPreview()) return;
      if ((ev.target as HTMLElement | null)?.closest?.(".sb-nav-root")) return;
      ev.preventDefault();
      void hide("modal", token).then(() => editor.focus());
    };
    globalThis.addEventListener("keydown", onKeyDown);
    return () => globalThis.removeEventListener("keydown", onKeyDown);
  }, [token]);

  if (!state) return null;
  const inset = typeof state.mode === "number" ? `${state.mode}px` : state.mode;
  return (
    <div
      className="sb-modal-backdrop"
      onClick={(ev) => {
        if (ev.target !== ev.currentTarget) return;
        void hide("modal").then(() => editor.focus());
      }}
    >
      <div
        className={
          "sb-modal sb-modal-centered" +
          (state.paintReady ? "" : " sb-modal-paint-pending")
        }
        style={{
          top: inset,
          maxHeight:
            typeof state.mode === "number"
              ? `calc(100% - ${state.mode * 2}px)`
              : undefined,
        }}
      >
        <NavErrorBoundary slot="modal">
          <NavRoot slot="modal" client={client} activation={state.activation} />
        </NavErrorBoundary>
      </div>
    </div>
  );
}
