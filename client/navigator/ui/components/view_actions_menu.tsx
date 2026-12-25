import type { Ref } from "@silverbulletmd/silverbullet/lib/ref";
import { useEffect, useRef } from "preact/hooks";
import type { Client } from "../../../client.ts";
import {
  moreIcon,
  widgetMenuItem,
} from "../../../codemirror/widgets/widget_menu.ts";
import { iconElement } from "../../../components/chrome_icons.tsx";
import {
  type PopupEntry,
  togglePopupMenu,
} from "../../../components/popup_menu.ts";
import { t, useLocale } from "../../../i18n/index.ts";
import { moveDock } from "../../navigator.ts";
import { dockIcon, dockLabel } from "./dock_menu.tsx";

export type DockPlacementOptions = {
  name: string;
  current: string;
  supported: string[];
};

/**
 * A docked view's ⋯ menu: the same button and popup as a `${…}` widget's, for
 * actions beside the dock toggle/close button. Dock placement options appear
 * here for sidebars/bottom panels so their panel icon can collapse directly.
 * Absent when there are no actions to offer.
 */
export function ViewActionsMenu({
  client,
  definition,
  copy,
  items,
  dock,
}: {
  client: Pick<Client, "navigate">;
  definition?: Ref;
  copy?: () => Promise<void>;
  items?: PopupEntry[];
  dock?: DockPlacementOptions;
}) {
  useLocale();
  const close = useRef<() => void>();
  useEffect(() => () => close.current?.(), []);
  const hasItems = !!items && items.length > 0;
  const hasDockMenu = !!dock && dock.supported.length > 1;
  if (!definition && !copy && !hasItems && !hasDockMenu) return null;
  return (
    <div className="sb-dock-menu-anchor">
      <button
        type="button"
        className="sb-nav-actions"
        data-button="menu"
        title={t("nav.widgetActions")}
        aria-label={t("nav.widgetActions")}
        aria-haspopup="menu"
        onClick={(e) => {
          e.stopPropagation();
          const button = e.currentTarget;
          const entries: PopupEntry[] = [
            ...(definition
              ? [widgetMenuItem("definition", t("nav.goToDefinition"))]
              : []),
            ...(copy
              ? [widgetMenuItem("copy", t("common.copyAsMarkdown"))]
              : []),
          ];
          if (hasItems && items) {
            if (entries.length > 0) entries.push({ kind: "separator" });
            entries.push(...items);
          }
          if (hasDockMenu && dock) {
            if (entries.length > 0) entries.push({ kind: "separator" });
            entries.push({ kind: "info", text: t("nav.dockPlacement") });
            for (const target of dock.supported) {
              entries.push({
                kind: "item",
                id: `dock:${target}`,
                label: dockLabel(target),
                icon: iconElement(dockIcon(target)),
                current: target === dock.current,
                run: () => {
                  if (target !== dock.current) {
                    void moveDock(dock.name, target);
                  }
                },
              });
            }
          }
          close.current = togglePopupMenu(button, entries, {
            onPick: (id) => {
              if (id === "definition" && definition) {
                void client.navigate(definition);
              } else if (id === "copy" && copy) {
                copy().catch(console.error);
              }
            },
            className: "sb-widget-menu",
          });
        }}
        dangerouslySetInnerHTML={{ __html: moreIcon }}
      />
    </div>
  );
}
