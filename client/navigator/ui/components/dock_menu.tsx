import type { JSX } from "preact";
import { useEffect, useRef } from "preact/hooks";
import {
  CHROME_ICON_PROPS,
  iconElement,
} from "../../../components/chrome_icons.tsx";
import { togglePopupMenu } from "../../../components/popup_menu.ts";
import { t, useLocale } from "../../../i18n/index.ts";
import { moveDock } from "../../navigator.ts";

const DOCK_KEYS = {
  "page-top": "nav.dock.page-top",
  "page-bottom": "nav.dock.page-bottom",
  lhs: "nav.dock.lhs",
  "lhs-bottom": "nav.dock.lhs-bottom",
  rhs: "nav.dock.rhs",
  "rhs-bottom": "nav.dock.rhs-bottom",
  bhs: "nav.dock.bhs",
  modal: "nav.dock.modal",
} as const;

export function dockLabel(dock: string): string {
  const key = DOCK_KEYS[dock as keyof typeof DOCK_KEYS];
  return key ? t(key) : dock;
}

export function dockIcon(dock: string) {
  const page = dock === "page-top" || dock === "page-bottom";
  const frame = page ? (
    <rect x="3.5" y="1.5" width="9" height="13" rx="1" />
  ) : (
    <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
  );
  const fills: Record<string, JSX.Element> = {
    "page-top": <rect x="5" y="3" width="6" height="2.5" rx="0.5" />,
    "page-bottom": <rect x="5" y="10.5" width="6" height="2.5" rx="0.5" />,
    lhs: <rect x="3.5" y="4.5" width="3" height="7" rx="0.5" />,
    "lhs-bottom": <rect x="3.5" y="8.5" width="3" height="3.2" rx="0.5" />,
    rhs: <rect x="9.5" y="4.5" width="3" height="7" rx="0.5" />,
    "rhs-bottom": <rect x="9.5" y="8.5" width="3" height="3.2" rx="0.5" />,
    bhs: <rect x="3.5" y="9" width="9" height="2.5" rx="0.5" />,
    modal: <rect x="4.5" y="5" width="7" height="4.5" rx="0.5" />,
  };
  return (
    <svg viewBox="0 0 16 16" {...CHROME_ICON_PROPS}>
      {frame}
      <g fill="currentColor" stroke="none">
        {fills[dock]}
      </g>
    </svg>
  );
}

export function DockMenu({
  name,
  current,
  supported,
}: {
  name: string;
  current: string;
  supported: string[];
}) {
  useLocale();
  const close = useRef<() => void>();
  useEffect(() => () => close.current?.(), []);
  if (supported.length < 2) return null;
  const currentLabel = dockLabel(current);
  const title = t("nav.dockMenuTitle", { dock: currentLabel });
  return (
    <div className="sb-dock-menu-anchor">
      <button
        type="button"
        className="sb-dock-button"
        title={title}
        aria-label={title}
        aria-haspopup="menu"
        onClick={(e) => {
          const button = e.currentTarget;
          close.current = togglePopupMenu(
            button,
            supported.map((dock) => ({
              kind: "item" as const,
              id: dock,
              label: dockLabel(dock),
              icon: iconElement(dockIcon(dock)),
              current: dock === current,
            })),
            {
              onPick: (dock) => {
                if (dock !== current) void moveDock(name, dock);
              },
            },
          );
        }}
      >
        {dockIcon(current)}
      </button>
    </div>
  );
}
