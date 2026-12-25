import { t, useLocale } from "../../../i18n/index.ts";
import { isNarrowScreen } from "../../../lib/mobile.ts";
import { moveDock } from "../../navigator.ts";
import {
  type DockDropTarget,
  setActiveDrag,
  useActiveDrag,
} from "../dock_layout_store.ts";

export type RectLike = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
};

export type DockDropRects = {
  lhs?: RectLike;
  lhsBottom?: RectLike;
  rhs?: RectLike;
  rhsBottom?: RectLike;
  bhs?: RectLike;
  main?: RectLike;
};

const DRAG_THRESHOLD_PX = 6;
const SPLIT_ZONE_RATIO = 0.38;
const SIDE_EDGE_PX = 88;
const BOTTOM_EDGE_PX = 64;

function inside(x: number, y: number, r?: RectLike): boolean {
  if (!r || r.width <= 0 || r.height <= 0) return false;
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

/**
 * Pure hit-testing for dragging a docked panel tab or header across
 * `lhs`, `lhs-bottom`, `rhs`, `rhs-bottom`, and `bhs`.
 */
export function hitTestDockDrop(
  x: number,
  y: number,
  _viewport: { width: number; height: number },
  rects: DockDropRects,
): DockDropTarget | undefined {
  if (inside(x, y, rects.lhsBottom)) {
    return { slot: "lhs-bottom", mode: "tab" };
  }
  if (inside(x, y, rects.lhs)) {
    const r = rects.lhs!;
    if (!rects.lhsBottom && y >= r.top + r.height * (1 - SPLIT_ZONE_RATIO)) {
      return { slot: "lhs-bottom", mode: "split" };
    }
    return { slot: "lhs", mode: "tab" };
  }

  if (inside(x, y, rects.rhsBottom)) {
    return { slot: "rhs-bottom", mode: "tab" };
  }
  if (inside(x, y, rects.rhs)) {
    const r = rects.rhs!;
    if (!rects.rhsBottom && y >= r.top + r.height * (1 - SPLIT_ZONE_RATIO)) {
      return { slot: "rhs-bottom", mode: "split" };
    }
    return { slot: "rhs", mode: "tab" };
  }

  if (inside(x, y, rects.bhs)) {
    return { slot: "bhs", mode: "tab" };
  }

  const main = rects.main;
  if (main && inside(x, y, main)) {
    const midY = main.top + main.height * 0.5;
    if (x <= main.left + SIDE_EDGE_PX) {
      return {
        slot: y >= midY ? "lhs-bottom" : "lhs",
        mode: "split",
      };
    }
    if (x >= main.right - SIDE_EDGE_PX) {
      return {
        slot: y >= midY ? "rhs-bottom" : "rhs",
        mode: "split",
      };
    }
    if (y >= main.bottom - BOTTOM_EDGE_PX) {
      return { slot: "bhs", mode: "split" };
    }
  }

  return undefined;
}

function queryRect(selector: string): RectLike | undefined {
  const el = document.querySelector(selector);
  if (!(el instanceof HTMLElement)) return undefined;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return undefined;
  return {
    left: r.left,
    top: r.top,
    right: r.right,
    bottom: r.bottom,
    width: r.width,
    height: r.height,
  };
}

function collectRects(): DockDropRects {
  return {
    lhs: queryRect('.sb-nav-root[data-slot="lhs"]'),
    lhsBottom: queryRect('.sb-nav-root[data-slot="lhs-bottom"]'),
    rhs: queryRect('.sb-nav-root[data-slot="rhs"]'),
    rhsBottom: queryRect('.sb-nav-root[data-slot="rhs-bottom"]'),
    bhs: queryRect('.sb-nav-root[data-slot="bhs"]'),
    main: queryRect("#sb-main"),
  };
}

function indicatorRect(
  target: DockDropTarget,
  rects: DockDropRects,
): RectLike | undefined {
  const main = rects.main;
  if (target.slot === "lhs-bottom") {
    if (rects.lhsBottom) return rects.lhsBottom;
    if (rects.lhs) {
      const h = rects.lhs.height * SPLIT_ZONE_RATIO;
      return {
        left: rects.lhs.left,
        top: rects.lhs.bottom - h,
        right: rects.lhs.right,
        bottom: rects.lhs.bottom,
        width: rects.lhs.width,
        height: h,
      };
    }
    if (main) {
      const h = main.height * 0.5;
      return {
        left: main.left,
        top: main.top + h,
        right: main.left + 220,
        bottom: main.bottom,
        width: 220,
        height: h,
      };
    }
  }
  if (target.slot === "lhs") {
    if (rects.lhs) return rects.lhs;
    if (main) {
      const h = main.height * 0.5;
      return {
        left: main.left,
        top: main.top,
        right: main.left + 220,
        bottom: main.top + h,
        width: 220,
        height: h,
      };
    }
  }
  if (target.slot === "rhs-bottom") {
    if (rects.rhsBottom) return rects.rhsBottom;
    if (rects.rhs) {
      const h = rects.rhs.height * SPLIT_ZONE_RATIO;
      return {
        left: rects.rhs.left,
        top: rects.rhs.bottom - h,
        right: rects.rhs.right,
        bottom: rects.rhs.bottom,
        width: rects.rhs.width,
        height: h,
      };
    }
    if (main) {
      const h = main.height * 0.5;
      return {
        left: main.right - 220,
        top: main.top + h,
        right: main.right,
        bottom: main.bottom,
        width: 220,
        height: h,
      };
    }
  }
  if (target.slot === "rhs") {
    if (rects.rhs) return rects.rhs;
    if (main) {
      const h = main.height * 0.5;
      return {
        left: main.right - 220,
        top: main.top,
        right: main.right,
        bottom: main.top + h,
        width: 220,
        height: h,
      };
    }
  }
  if (target.slot === "bhs") {
    if (rects.bhs) return rects.bhs;
    if (main) {
      const h = Math.min(180, main.height * 0.35);
      return {
        left: main.left,
        top: main.bottom - h,
        right: main.right,
        bottom: main.bottom,
        width: main.width,
        height: h,
      };
    }
  }
  return undefined;
}

export function startDockPointerDrag(
  e: PointerEvent,
  opts: {
    view: string;
    fromSlot: string;
    label: string;
    onClick?: () => void;
  },
): void {
  if (e.button !== 0) return;
  if (isNarrowScreen()) {
    opts.onClick?.();
    return;
  }

  const startX = e.clientX;
  const startY = e.clientY;
  let dragging = false;
  let latestTarget: DockDropTarget | undefined;

  const cleanup = () => {
    globalThis.removeEventListener("pointermove", onMove, true);
    globalThis.removeEventListener("pointerup", onUp, true);
    globalThis.removeEventListener("pointercancel", onCancel, true);
    globalThis.removeEventListener("keydown", onKeyDown, true);
    document.body.classList.remove("sb-dock-dragging");
    setActiveDrag(undefined);
  };

  const onMove = (ev: PointerEvent) => {
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    if (!dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
    if (!dragging) {
      dragging = true;
      document.body.classList.add("sb-dock-dragging");
    }
    ev.preventDefault();
    const rects = collectRects();
    latestTarget = hitTestDockDrop(
      ev.clientX,
      ev.clientY,
      { width: globalThis.innerWidth, height: globalThis.innerHeight },
      rects,
    );
    setActiveDrag({
      view: opts.view,
      fromSlot: opts.fromSlot,
      label: opts.label,
      pointerX: ev.clientX,
      pointerY: ev.clientY,
      target: latestTarget,
    });
  };

  const onUp = () => {
    const wasDragging = dragging;
    const target = latestTarget;
    cleanup();
    if (!wasDragging) {
      opts.onClick?.();
      return;
    }
    if (target && (target.slot !== opts.fromSlot || target.mode === "split")) {
      void moveDock(opts.view, target.slot);
    }
  };

  const onCancel = () => {
    cleanup();
  };

  const onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === "Escape") {
      ev.preventDefault();
      ev.stopPropagation();
      cleanup();
    }
  };

  globalThis.addEventListener("pointermove", onMove, true);
  globalThis.addEventListener("pointerup", onUp, true);
  globalThis.addEventListener("pointercancel", onCancel, true);
  globalThis.addEventListener("keydown", onKeyDown, true);
}

/** Global ghost pill + drop target outline while dragging a panel tab/title. */
export function DockDragOverlay() {
  useLocale();
  const drag = useActiveDrag();
  if (!drag) return null;

  const rects = collectRects();
  const rect = drag.target ? indicatorRect(drag.target, rects) : undefined;
  const showIndicator =
    drag.target &&
    rect &&
    (drag.target.slot !== drag.fromSlot || drag.target.mode === "split");

  return (
    <>
      {showIndicator && rect && drag.target && (
        <div
          className="sb-dock-drop-indicator"
          data-drop-slot={drag.target.slot}
          data-drop-mode={drag.target.mode}
          style={{
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
          }}
        >
          <span className="sb-dock-drop-label">
            {t(
              drag.target.mode === "split"
                ? "nav.dropDockSplit"
                : "nav.dropDockTab",
            )}
          </span>
        </div>
      )}
      <div
        className="sb-dock-drag-ghost"
        style={{
          left: `${drag.pointerX + 12}px`,
          top: `${drag.pointerY + 12}px`,
        }}
      >
        {drag.label}
      </div>
    </>
  );
}
