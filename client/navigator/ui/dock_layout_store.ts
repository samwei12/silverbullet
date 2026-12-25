import { useEffect, useState } from "preact/hooks";
import { DEFAULT_SPLIT_BOTTOM_HEIGHT } from "../../../plug-api/ui/dock_size.ts";
import type { DockSide, WindowDock } from "../types.ts";

export type DockDropTarget = {
  slot: WindowDock;
  mode: "tab" | "split";
};

export type ActiveDockDrag = {
  view: string;
  fromSlot: string;
  label: string;
  pointerX: number;
  pointerY: number;
  target?: DockDropTarget;
};

const slotTabs = new Map<string, string[]>();
const columnWidths = new Map<DockSide, number>();
const splitHeights = new Map<DockSide, number>();
let activeDrag: ActiveDockDrag | undefined;

const listeners = new Set<() => void>();

function notify() {
  for (const listener of [...listeners]) listener();
}

export function getSlotTabs(slot: string): string[] {
  return slotTabs.get(slot) ?? [];
}

export function setSlotTabs(slot: string, tabs: string[]): void {
  const deduped = [...new Set(tabs.filter((t) => typeof t === "string" && t))];
  const prev = slotTabs.get(slot);
  if (
    prev &&
    prev.length === deduped.length &&
    prev.every((v, i) => v === deduped[i])
  ) {
    return;
  }
  if (deduped.length === 0) {
    slotTabs.delete(slot);
  } else {
    slotTabs.set(slot, deduped);
  }
  notify();
}

export function clearSlotTabs(slot: string): void {
  if (slotTabs.delete(slot)) notify();
}

export function useSlotTabs(slot: string): string[] {
  const [tabs, setTabs] = useState<string[]>(() => getSlotTabs(slot));
  useEffect(() => {
    setTabs(getSlotTabs(slot));
    const listener = () => setTabs(getSlotTabs(slot));
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, [slot]);
  return tabs;
}

export function getColumnWidth(side: DockSide): number | undefined {
  return columnWidths.get(side);
}

export function setColumnWidth(side: DockSide, width?: number): void {
  if (width === undefined) {
    if (columnWidths.delete(side)) notify();
    return;
  }
  if (columnWidths.get(side) === width) return;
  columnWidths.set(side, width);
  notify();
}

export function useColumnWidth(side: DockSide): number | undefined {
  const [width, setWidth] = useState<number | undefined>(() =>
    getColumnWidth(side),
  );
  useEffect(() => {
    setWidth(getColumnWidth(side));
    const listener = () => setWidth(getColumnWidth(side));
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, [side]);
  return width;
}

export function getSplitHeight(side: DockSide): number {
  return splitHeights.get(side) ?? DEFAULT_SPLIT_BOTTOM_HEIGHT;
}

export function setSplitHeight(side: DockSide, height?: number): void {
  if (height === undefined) {
    if (splitHeights.delete(side)) notify();
    return;
  }
  if (splitHeights.get(side) === height) return;
  splitHeights.set(side, height);
  notify();
}

export function useSplitHeight(side: DockSide): number {
  const [height, setHeight] = useState<number>(() => getSplitHeight(side));
  useEffect(() => {
    setHeight(getSplitHeight(side));
    const listener = () => setHeight(getSplitHeight(side));
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, [side]);
  return height;
}

export function getActiveDrag(): ActiveDockDrag | undefined {
  return activeDrag;
}

export function setActiveDrag(state?: ActiveDockDrag): void {
  activeDrag = state;
  notify();
}

export function useActiveDrag(): ActiveDockDrag | undefined {
  const [drag, setDrag] = useState<ActiveDockDrag | undefined>(() =>
    getActiveDrag(),
  );
  useEffect(() => {
    setDrag(getActiveDrag());
    const listener = () => setDrag(getActiveDrag());
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);
  return drag;
}

export function resetDockLayoutStore(): void {
  slotTabs.clear();
  columnWidths.clear();
  splitHeights.clear();
  activeDrag = undefined;
  notify();
}
