/**
 * The content-agnostic half of the navigator's dock/panel management:
 * activation tokens, window-dock/modal show-hide-resize plumbing, multi-tab
 * split sidebars, and boot restore. Mounting itself is `ui/slots.ts`; shared
 * split/tab/column state lives in `ui/dock_layout_store.ts`.
 */

import { datastore, editor } from "@silverbulletmd/silverbullet/syscalls";
import {
  clampDockSize,
  clampSplitHeight,
} from "../../plug-api/ui/dock_size.ts";
import { isNarrowScreen } from "../lib/mobile.ts";
import {
  type DockSide,
  dockSideOf,
  isSideDock,
  isWindowDock,
  normalizeDockAlias,
  WINDOW_DOCKS,
} from "./types.ts";
import {
  clearSlotTabs,
  setColumnWidth,
  setSlotTabs,
  setSplitHeight,
} from "./ui/dock_layout_store.ts";
import {
  focusedSlot,
  hideSlot,
  type NavActivation,
  setDockTarget,
  showSlot,
} from "./ui/slots.ts";
import type { DockedView } from "./view_defaults.ts";

export type PanelLifecycleMeta = {
  dock: string;
  supportedDocks?: string[];
};

export type Activation = NavActivation;

export type OpenOpts = {
  quiet?: boolean;
  phrase?: string;
  from?: string;
  segment?: string;
  dropdown?: unknown;
  focus?: boolean;
  /** Keep existing tabs in the target slot and append/focus this view as a tab. */
  asTab?: boolean;
};

export type HideOpts = {
  recordIntent?: boolean;
  restoreDisplaced?: boolean;
};

export type LayoutSlotSpec = {
  tabs: string[];
  active?: string;
};

export type ApplyLayoutSpec = {
  slots: Record<string, LayoutSlotSpec>;
  widths?: Partial<Record<DockSide, number>>;
  splitHeights?: Partial<Record<DockSide, number>>;
};

type SideSnapshot = {
  topTabs: string[];
  topActive?: string;
  bottomTabs: string[];
  bottomActive?: string;
};

const NAMESPACE = "navigator";
const MODAL_SLOT = "modal";
const MODAL_MODE = 100;
const DEFAULT_WIDTH = 260;
const DEFAULT_HEIGHT = 300;

export type PanelLifecycleConfig = {
  sidebarSlots?: string[];
  getMeta(name: string): PanelLifecycleMeta | undefined;
  getForcedOpens?(): { name: string; dock: string }[];
  onSuperseded?(previousView: string): void;
  onSlotClosedWithoutSuccessor?(view: string): void;
  resolveDock?(name: string, meta: PanelLifecycleMeta): Promise<string>;
  defaultWidth?(name: string): number | undefined;
  defaultHeight?(name: string): number | undefined;
  getDefaultOpens?(): string[];
  sidebarDefaultOpen?(name: string): Promise<boolean>;
};

export function createPanelLifecycle(config: PanelLifecycleConfig) {
  const sidebarSlots = config.sidebarSlots ?? [...WINDOW_DOCKS];

  function sizeMode(slot: string, size: number): string {
    return `0 0 ${clampDockSize(slot, size)}px`;
  }

  function sizeKey(slot: string): "width" | "height" {
    return slot === "bhs" ? "height" : "width";
  }

  function startingSize(name: string, slot: string): number {
    return slot === "bhs"
      ? (config.defaultHeight?.(name) ?? DEFAULT_HEIGHT)
      : (config.defaultWidth?.(name) ?? DEFAULT_WIDTH);
  }

  function dockedKey(slot: string) {
    return [NAMESPACE, "docked", slot];
  }

  function tabsKey(slot: string) {
    return [NAMESPACE, "tabs", slot];
  }

  function columnWidthKey(side: DockSide) {
    return [NAMESPACE, "column", side, "width"];
  }

  function splitHeightKey(side: DockSide) {
    return [NAMESPACE, "split", side, "bottomHeight"];
  }

  function sideSnapshotKey(side: DockSide) {
    return [NAMESPACE, "sideSnapshot", side];
  }

  const pendingActivation = new Map<string, Activation>();
  let activationToken = 0;
  let invalidationToken = 0;
  const slotInvalidatedAt = new Map<string, number>();

  const visibleDockView = new Map<string, string>();
  const displaced = new Map<string, string>();
  const slotMode = new Map<string, number | string>();
  const sideSnapshots = new Map<DockSide, SideSnapshot>();
  const slotTabsLocal = new Map<string, string[]>();

  function readTabs(slot: string): string[] {
    return slotTabsLocal.get(slot) ?? [];
  }

  function writeTabs(slot: string, tabs: string[]) {
    slotTabsLocal.set(slot, tabs);
    setSlotTabs(slot, tabs);
  }

  function dropTabs(slot: string) {
    slotTabsLocal.delete(slot);
    clearSlotTabs(slot);
  }

  function current(slot: string): Activation | undefined {
    return pendingActivation.get(slot);
  }

  async function resolveSlotSize(name: string, slot: string): Promise<number> {
    const saved = await datastore.get([NAMESPACE, name, sizeKey(slot)]);
    if (typeof saved === "number") {
      return clampDockSize(slot, saved);
    }
    const side = dockSideOf(slot);
    if (side) {
      const colSaved = await datastore.get(columnWidthKey(side));
      if (typeof colSaved === "number") {
        return clampDockSize(slot, colSaved);
      }
    }
    return clampDockSize(slot, startingSize(name, slot));
  }

  function updateMobileTargetForSide(slot: string, name?: string) {
    if (slot === "lhs" || slot === "rhs") {
      setDockTarget(slot, name);
      return;
    }
    const side = dockSideOf(slot);
    if (!side) return;
    if (name !== undefined && !pendingActivation.has(side)) {
      setDockTarget(side, name);
    }
  }

  async function activateShow(
    name: string,
    passive: boolean,
    opts?: OpenOpts,
    slotOverride?: string,
  ): Promise<boolean> {
    const startedAt = invalidationToken;
    const meta = config.getMeta(name);
    if (!meta) {
      if (!opts?.quiet) {
        await editor.flashNotification(
          `No navigator view named ${name}`,
          "error",
        );
      }
      return false;
    }
    const rawSlot = slotOverride
      ? slotOverride
      : config.resolveDock
        ? await config.resolveDock(name, meta)
        : meta.dock;
    const slot = normalizeDockAlias(rawSlot);
    if ((slotInvalidatedAt.get(slot) ?? 0) > startedAt) return false;

    if (
      !passive &&
      opts?.focus !== false &&
      slot !== MODAL_SLOT &&
      visibleDockView.get(slot) === name &&
      focusedSlot() === slot
    ) {
      await hide(slot);
      await editor.focus();
      return true;
    }

    const previous = pendingActivation.get(slot);
    if (passive && previous && (!previous.passive || previous.view === name)) {
      return false;
    }

    try {
      const token = ++activationToken;
      const { quiet: _quiet, asTab, ...bag } = opts ?? {};
      const activation: Activation = {
        view: name,
        token,
        passive,
        ...bag,
      };
      pendingActivation.set(slot, activation);
      const existingTabs = readTabs(slot);
      const keepTabs = asTab === true || existingTabs.length > 1;
      if (
        !keepTabs &&
        previous &&
        previous.view !== name &&
        sidebarSlots.includes(slot)
      ) {
        displaced.set(slot, previous.view);
      } else if (!previous) {
        displaced.delete(slot);
      }
      let mode: number | string = MODAL_MODE;
      let resolvedSize: number | undefined;
      if (slot !== MODAL_SLOT) {
        // Keep the per-view size lookup first so callers/tests mocking its
        // rejection still settle via onSuperseded cleanly.
        const saved = await datastore.get([NAMESPACE, name, sizeKey(slot)]);
        if (pendingActivation.get(slot)?.token !== token) return false;
        if (typeof saved === "number") {
          resolvedSize = clampDockSize(slot, saved);
        } else if (isSideDock(slot)) {
          const side = dockSideOf(slot)!;
          const colSaved = await datastore.get(columnWidthKey(side));
          if (pendingActivation.get(slot)?.token !== token) return false;
          resolvedSize = clampDockSize(
            slot,
            typeof colSaved === "number" ? colSaved : startingSize(name, slot),
          );
        } else {
          resolvedSize = clampDockSize(slot, startingSize(name, slot));
        }
        mode = sizeMode(slot, resolvedSize);
      }
      slotMode.set(slot, mode);
      showSlot(slot, mode, activation, slot === MODAL_SLOT);
      if (slot !== MODAL_SLOT) {
        visibleDockView.set(slot, name);
        await datastore.set(dockedKey(slot), name);
        await datastore.set([NAMESPACE, name, "open"], true);
        if (isSideDock(slot) && resolvedSize !== undefined) {
          setColumnWidth(dockSideOf(slot)!, resolvedSize);
        }
        updateMobileTargetForSide(slot, name);
        if (keepTabs) {
          const nextTabs = existingTabs.includes(name)
            ? existingTabs
            : [...existingTabs, name];
          writeTabs(slot, nextTabs);
          await datastore.set(tabsKey(slot), nextTabs);
        } else {
          writeTabs(slot, [name]);
        }
      }
      return true;
    } finally {
      if (previous && previous.view !== name) {
        config.onSuperseded?.(previous.view);
      }
    }
  }

  function open(name: string, opts?: OpenOpts): Promise<boolean> {
    return activateShow(name, false, opts);
  }

  async function replaceInSlot(
    slot: string,
    name: string,
    bag?: { phrase?: string; from?: string },
  ): Promise<void> {
    const meta = config.getMeta(name);
    if (!meta) {
      await editor.flashNotification(
        `No navigator view named ${name}`,
        "error",
      );
      return;
    }
    const previous = pendingActivation.get(slot);
    try {
      const token = ++activationToken;
      const activation: Activation = {
        view: name,
        token,
        ...bag,
      };
      pendingActivation.set(slot, activation);
      showSlot(
        slot,
        slotMode.get(slot) ??
          (slot === MODAL_SLOT
            ? MODAL_MODE
            : sizeMode(slot, startingSize(name, slot))),
        activation,
        false,
      );
      if (slot !== MODAL_SLOT) visibleDockView.set(slot, name);
    } finally {
      if (previous && previous.view !== name) {
        config.onSuperseded?.(previous.view);
      }
    }
  }

  async function hide(
    slot: string,
    expectedToken?: number,
    opts?: HideOpts,
  ): Promise<void> {
    const normalizedSlot = normalizeDockAlias(slot);
    const pending = pendingActivation.get(normalizedSlot);
    if (
      expectedToken !== undefined &&
      (!pending || pending.token !== expectedToken)
    ) {
      return;
    }
    slotInvalidatedAt.set(normalizedSlot, ++invalidationToken);
    visibleDockView.delete(normalizedSlot);
    pendingActivation.delete(normalizedSlot);
    if (pending) config.onSlotClosedWithoutSuccessor?.(pending.view);
    if (sidebarSlots.includes(normalizedSlot)) {
      const resident = await datastore.get(dockedKey(normalizedSlot));
      const existingTabs = readTabs(normalizedSlot);
      if (opts?.recordIntent !== false) {
        await datastore.del(dockedKey(normalizedSlot));
        await datastore.del(tabsKey(normalizedSlot));
        if (normalizedSlot === "lhs" || normalizedSlot === "rhs") {
          setDockTarget(normalizedSlot);
        }
        dropTabs(normalizedSlot);
      } else {
        dropTabs(normalizedSlot);
      }
      if (opts?.recordIntent !== false) {
        if (pending) {
          await datastore.set([NAMESPACE, pending.view, "open"], false);
        }
        for (const tabView of existingTabs) {
          if (tabView !== pending?.view) {
            await datastore.set([NAMESPACE, tabView, "open"], false);
          }
        }
        if (typeof resident === "string" && resident !== pending?.view) {
          await datastore.set([NAMESPACE, resident, "open"], false);
        }
      }
    }
    const back = displaced.get(normalizedSlot);
    displaced.delete(normalizedSlot);
    if (back && opts?.restoreDisplaced === false) {
      hideSlot(normalizedSlot);
      if (opts.recordIntent !== false) {
        await datastore.set([NAMESPACE, back, "open"], false);
      }
      return;
    }
    if (back && opts?.restoreDisplaced !== false && config.getMeta(back)) {
      await activateShow(back, true);
      return;
    }
    hideSlot(normalizedSlot);
  }

  async function closeSlot(
    slot: string,
    expectedToken?: number,
    opts?: HideOpts,
  ): Promise<void> {
    await hide(slot, expectedToken, { ...opts, restoreDisplaced: false });
  }

  async function dockView(
    name: string,
    rawTargetSlot: string,
    opts?: { focus?: boolean },
  ): Promise<boolean> {
    const targetSlot = normalizeDockAlias(rawTargetSlot);
    if (!isWindowDock(targetSlot)) return false;
    const meta = config.getMeta(name);
    if (!meta) return false;

    // Remove from any other window slot without marking the moved view closed.
    for (const s of sidebarSlots) {
      if (s === targetSlot) continue;
      const tabs = readTabs(s);
      const active = pendingActivation.get(s)?.view;
      if (!tabs.includes(name) && active !== name) continue;

      const remaining = tabs.filter((v) => v !== name);
      if (remaining.length > 0) {
        writeTabs(s, remaining);
        await datastore.set(tabsKey(s), remaining);
        if (active === name) {
          pendingActivation.delete(s);
          visibleDockView.delete(s);
          const nextActive = remaining[remaining.length - 1];
          await activateShow(nextActive, true, { asTab: true, focus: false }, s);
        }
      } else {
        slotInvalidatedAt.set(s, ++invalidationToken);
        visibleDockView.delete(s);
        pendingActivation.delete(s);
        displaced.delete(s);
        dropTabs(s);
        await datastore.del(dockedKey(s));
        await datastore.del(tabsKey(s));
        if (s === "lhs" || s === "rhs") setDockTarget(s);
        hideSlot(s);
      }
    }

    await datastore.set([NAMESPACE, name, "dock"], targetSlot);
    await datastore.set([NAMESPACE, name, "open"], true);

    const existingTargetTabs = readTabs(targetSlot);
    const activeTarget = pendingActivation.get(targetSlot)?.view;
    const baseTabs =
      existingTargetTabs.length > 0
        ? existingTargetTabs
        : activeTarget
          ? [activeTarget]
          : [];
    const nextTargetTabs = baseTabs.includes(name)
      ? baseTabs
      : [...baseTabs, name];
    writeTabs(targetSlot, nextTargetTabs);
    await datastore.set(tabsKey(targetSlot), nextTargetTabs);

    return activateShow(
      name,
      false,
      {
        asTab: true,
        focus: opts?.focus ?? false,
      },
      targetSlot,
    );
  }

  async function selectTab(slot: string, name: string): Promise<boolean> {
    const normalizedSlot = normalizeDockAlias(slot);
    if (!config.getMeta(name)) return false;
    const tabs = readTabs(normalizedSlot);
    if (tabs.length > 0 && !tabs.includes(name)) return false;
    return activateShow(
      name,
      false,
      { asTab: true, focus: false },
      normalizedSlot,
    );
  }

  async function resize(data: {
    slot: string;
    width?: number;
    height?: number;
    commit?: boolean;
  }): Promise<void> {
    const slot = normalizeDockAlias(data.slot);
    const name = visibleDockView.get(slot);
    if (!name || !pendingActivation.has(slot)) return;
    const key = sizeKey(slot);
    const requested = key === "height" ? data.height : data.width;
    if (requested === undefined) return;
    const size = clampDockSize(slot, requested);
    if (data.commit) {
      await datastore.set([NAMESPACE, name, key], size);
      const side = dockSideOf(slot);
      if (side) await datastore.set(columnWidthKey(side), size);
    }
    const activation = pendingActivation.get(slot);
    if (!activation) return;
    const mode = sizeMode(slot, size);
    slotMode.set(slot, mode);
    const side = dockSideOf(slot);
    if (side) setColumnWidth(side, size);
    showSlot(slot, mode, activation);
  }

  async function resizeColumn(
    side: DockSide,
    width: number,
    commit?: boolean,
  ): Promise<void> {
    const size = clampDockSize(side, width);
    setColumnWidth(side, size);
    const slotsOnSide: string[] = [side, `${side}-bottom`];
    const mode = sizeMode(side, size);
    for (const slot of slotsOnSide) {
      const name = visibleDockView.get(slot);
      const activation = pendingActivation.get(slot);
      if (!name || !activation) continue;
      slotMode.set(slot, mode);
      showSlot(slot, mode, activation);
      if (commit) {
        await datastore.set([NAMESPACE, name, "width"], size);
      }
    }
    if (commit) {
      await datastore.set(columnWidthKey(side), size);
    }
  }

  async function resizeSplit(
    side: DockSide,
    bottomHeight: number,
    containerHeight: number,
    commit?: boolean,
  ): Promise<void> {
    const clamped = clampSplitHeight(bottomHeight, containerHeight);
    setSplitHeight(side, clamped);
    if (commit) {
      await datastore.set(splitHeightKey(side), clamped);
    }
  }

  async function toggleSide(
    side: DockSide,
    fallbackTopView?: string,
    fallbackBottomView?: string,
  ): Promise<"opened" | "closed"> {
    const topSlot = side;
    const bottomSlot = `${side}-bottom`;
    const topOpen = pendingActivation.has(topSlot);
    const bottomOpen = pendingActivation.has(bottomSlot);

    if (topOpen || bottomOpen) {
      const snap: SideSnapshot = {
        topTabs: topOpen ? [...readTabs(topSlot)] : [],
        topActive: pendingActivation.get(topSlot)?.view,
        bottomTabs: bottomOpen ? [...readTabs(bottomSlot)] : [],
        bottomActive: pendingActivation.get(bottomSlot)?.view,
      };
      sideSnapshots.set(side, snap);
      await datastore.set(sideSnapshotKey(side), snap);
      if (topOpen) await closeSlot(topSlot);
      if (bottomOpen) await closeSlot(bottomSlot);
      return "closed";
    }

    let snap = sideSnapshots.get(side);
    if (!snap) {
      const stored = await datastore.get(sideSnapshotKey(side));
      if (stored && typeof stored === "object" && !Array.isArray(stored)) {
        snap = stored as SideSnapshot;
      }
    }

    let openedAny = false;
    if (snap) {
      const topTabs = (snap.topTabs ?? []).filter((v) => !!config.getMeta(v));
      const topActive =
        snap.topActive && config.getMeta(snap.topActive)
          ? snap.topActive
          : topTabs[0];
      if (topActive) {
        const nextTop = topTabs.includes(topActive)
          ? topTabs
          : [topActive, ...topTabs];
        writeTabs(topSlot, nextTop);
        await datastore.set(tabsKey(topSlot), nextTop);
        await activateShow(
          topActive,
          false,
          { asTab: true, focus: false },
          topSlot,
        );
        openedAny = true;
      }

      const bottomTabs = (snap.bottomTabs ?? []).filter(
        (v) => !!config.getMeta(v),
      );
      const bottomActive =
        snap.bottomActive && config.getMeta(snap.bottomActive)
          ? snap.bottomActive
          : bottomTabs[0];
      if (bottomActive) {
        const nextBottom = bottomTabs.includes(bottomActive)
          ? bottomTabs
          : [bottomActive, ...bottomTabs];
        writeTabs(bottomSlot, nextBottom);
        await datastore.set(tabsKey(bottomSlot), nextBottom);
        await activateShow(
          bottomActive,
          false,
          { asTab: true, focus: false },
          bottomSlot,
        );
        openedAny = true;
      }
    }

    if (!openedAny) {
      if (fallbackTopView && config.getMeta(fallbackTopView)) {
        await dockView(fallbackTopView, topSlot, { focus: false });
        openedAny = true;
      }
      if (fallbackBottomView && config.getMeta(fallbackBottomView)) {
        await dockView(fallbackBottomView, bottomSlot, { focus: false });
        openedAny = true;
      }
    }

    return openedAny ? "opened" : "closed";
  }

  async function applyLayout(spec: ApplyLayoutSpec): Promise<void> {
    const normalizedSlots = new Map<
      string,
      { tabs: string[]; active: string }
    >();
    const wantedViews = new Set<string>();

    for (const [rawSlot, entry] of Object.entries(spec.slots ?? {})) {
      const slot = normalizeDockAlias(rawSlot);
      if (!isWindowDock(slot) || !entry || !Array.isArray(entry.tabs)) continue;
      const validTabs = [
        ...new Set(entry.tabs.filter((v) => typeof v === "string" && !!config.getMeta(v))),
      ];
      if (validTabs.length === 0) continue;
      const active =
        entry.active && validTabs.includes(entry.active)
          ? entry.active
          : validTabs[0];
      normalizedSlots.set(slot, { tabs: validTabs, active });
      for (const v of validTabs) wantedViews.add(v);
    }

    // Reconcile widths & split heights first so panes open at their target geometry.
    for (const side of ["lhs", "rhs"] as const) {
      const w = spec.widths?.[side];
      if (typeof w === "number" && Number.isFinite(w)) {
        const clamped = clampDockSize(side, w);
        setColumnWidth(side, clamped);
        await datastore.set(columnWidthKey(side), clamped);
      }
      const h = spec.splitHeights?.[side];
      if (typeof h === "number" && Number.isFinite(h)) {
        const viewportH = (globalThis.innerHeight ?? 840) - 48;
        const clamped = clampSplitHeight(h, viewportH);
        setSplitHeight(side, clamped);
        await datastore.set(splitHeightKey(side), clamped);
      }
    }

    // Clear slots not present in the new layout.
    for (const slot of sidebarSlots) {
      if (normalizedSlots.has(slot)) continue;
      const prevTabs = readTabs(slot);
      const prevActive = pendingActivation.get(slot)?.view;
      const prevDisplaced = displaced.get(slot);
      slotInvalidatedAt.set(slot, ++invalidationToken);
      visibleDockView.delete(slot);
      pendingActivation.delete(slot);
      displaced.delete(slot);
      dropTabs(slot);
      await datastore.del(dockedKey(slot));
      await datastore.del(tabsKey(slot));
      if (slot === "lhs" || slot === "rhs") setDockTarget(slot);
      hideSlot(slot);
      for (const v of [prevActive, prevDisplaced, ...prevTabs]) {
        if (v && !wantedViews.has(v)) {
          await datastore.set([NAMESPACE, v, "open"], false);
        }
      }
    }

    // Mount all requested slots with their tabs and active view.
    for (const [slot, entry] of normalizedSlots.entries()) {
      const prevTabs = readTabs(slot);
      const prevActive = pendingActivation.get(slot)?.view;
      for (const v of [prevActive, ...prevTabs]) {
        if (v && !wantedViews.has(v)) {
          await datastore.set([NAMESPACE, v, "open"], false);
        }
      }
      pendingActivation.delete(slot);
      displaced.delete(slot);
      for (const v of entry.tabs) {
        await datastore.set([NAMESPACE, v, "dock"], slot);
        await datastore.set([NAMESPACE, v, "open"], true);
      }
      await datastore.set(tabsKey(slot), entry.tabs);
      await datastore.set(dockedKey(slot), entry.active);
      writeTabs(slot, entry.tabs);
      await activateShow(
        entry.active,
        true,
        { asTab: true, focus: false },
        slot,
      );
    }
  }

  async function restoreDocks(): Promise<void> {
    const narrow = isNarrowScreen();
    const narrowTargets = new Map<string, string>();

    if (!narrow) {
      for (const side of ["lhs", "rhs"] as const) {
        const savedWidth = await datastore.get(columnWidthKey(side));
        if (typeof savedWidth === "number") {
          setColumnWidth(side, clampDockSize(side, savedWidth));
        }
        const savedSplit = await datastore.get(splitHeightKey(side));
        if (typeof savedSplit === "number") {
          const viewportH = (globalThis.innerHeight ?? 840) - 48;
          setSplitHeight(side, clampSplitHeight(savedSplit, viewportH));
        }
      }
    }

    const forced = new Map<string, string>();
    for (const view of config.getForcedOpens?.() ?? []) {
      const slot = normalizeDockAlias(view.dock);
      if (sidebarSlots.includes(slot)) forced.set(slot, view.name);
    }

    for (const slot of sidebarSlots) {
      const savedTabsRaw = await datastore.get(tabsKey(slot));
      const validSavedTabs: string[] = [];
      if (Array.isArray(savedTabsRaw)) {
        for (const candidate of savedTabsRaw) {
          if (typeof candidate !== "string") continue;
          const meta = config.getMeta(candidate);
          if (!meta) continue;
          const resolved = normalizeDockAlias(
            config.resolveDock
              ? await config.resolveDock(candidate, meta)
              : meta.dock,
          );
          if (resolved === slot && !validSavedTabs.includes(candidate)) {
            validSavedTabs.push(candidate);
          }
        }
      }

      let name = forced.get(slot);
      if (!name) {
        const saved = await datastore.get(dockedKey(slot));
        if (typeof saved === "string") {
          const meta = config.getMeta(saved);
          // Keep unresolved names: the view may not be indexed yet. Retry next boot.
          if (!meta) continue;
          const resolved = normalizeDockAlias(
            config.resolveDock
              ? await config.resolveDock(saved, meta)
              : meta.dock,
          );
          if (resolved !== slot) {
            await datastore.del(dockedKey(slot));
          } else {
            name = saved;
          }
        }
        if (!name && validSavedTabs.length > 0) {
          name = validSavedTabs[0];
        }
        if (!name) continue;
      }

      if (narrow) {
        narrowTargets.set(slot, name);
      } else {
        if (validSavedTabs.length > 0) {
          const mergedTabs = validSavedTabs.includes(name)
            ? validSavedTabs
            : [name, ...validSavedTabs];
          writeTabs(slot, mergedTabs);
        }
        await activateShow(
          name,
          true,
          {
            asTab: validSavedTabs.length > 1,
          },
          slot,
        );
      }
    }

    const configuredOpens = [...(config.getDefaultOpens?.() ?? [])].sort();
    for (const name of configuredOpens) {
      const meta = config.getMeta(name);
      if (!meta) continue;
      const slot = normalizeDockAlias(
        config.resolveDock ? await config.resolveDock(name, meta) : meta.dock,
      );
      if (!sidebarSlots.includes(slot)) continue;
      const occupant = narrow
        ? narrowTargets.get(slot)
        : pendingActivation.get(slot)?.view;
      if (occupant) {
        if (occupant === name) continue;
        if (!(await config.sidebarDefaultOpen?.(name))) continue;
        if (!narrow) {
          const existingTabs = readTabs(slot);
          const base = existingTabs.length > 0 ? existingTabs : [occupant];
          if (!base.includes(name)) {
            const nextTabs = [...base, name];
            writeTabs(slot, nextTabs);
            await datastore.set(tabsKey(slot), nextTabs);
          }
        }
        continue;
      }
      if (!(await config.sidebarDefaultOpen?.(name))) continue;
      if (narrow) narrowTargets.set(slot, name);
      else await activateShow(name, true, undefined, slot);
    }

    if (narrow) {
      for (const side of ["lhs", "rhs"] as const) {
        setDockTarget(
          side,
          narrowTargets.get(side) ?? narrowTargets.get(`${side}-bottom`),
        );
      }
    }
  }

  async function docked(ignore: string[] = []): Promise<DockedView[]> {
    const out: DockedView[] = [];
    for (const slot of WINDOW_DOCKS) {
      let view = pendingActivation.get(slot)?.view;
      if (!view) continue;
      if (ignore.includes(view)) view = displaced.get(slot);
      const tabs = readTabs(slot).filter((v) => !ignore.includes(v));
      if (tabs.length > 1) {
        for (const tabView of tabs) {
          const size = await resolveSlotSize(tabView, slot);
          out.push({ slot, view: tabView, size });
        }
        continue;
      }
      if (!view && tabs.length === 1) view = tabs[0];
      if (!view) continue;
      const size = await resolveSlotSize(view, slot);
      out.push({ slot, view, size });
    }
    return out;
  }

  return {
    current,
    docked,
    open,
    dockView,
    selectTab,
    replaceInSlot,
    resize,
    resizeColumn,
    resizeSplit,
    toggleSide,
    applyLayout,
    hide,
    closeSlot,
    restoreDocks,
  };
}
