import { beforeEach, expect, test, vi } from "vitest";

const storeMap = new Map<string, unknown>();
const keyStr = (k: unknown[]) => JSON.stringify(k);

const datastore = {
  get: vi.fn(async (key: unknown[]) => storeMap.get(keyStr(key))),
  set: vi.fn(async (key: unknown[], value: unknown) => {
    storeMap.set(keyStr(key), value);
  }),
  del: vi.fn(async (key: unknown[]) => {
    storeMap.delete(keyStr(key));
  }),
};
const editor = {
  focus: vi.fn<() => Promise<void>>(async () => {}),
  flashNotification: vi.fn<(msg: string, kind?: string) => Promise<void>>(
    async () => {},
  ),
};
const slots = {
  showSlot: vi.fn<(...args: unknown[]) => void>(),
  hideSlot: vi.fn<(slot: string) => void>(),
  focusedSlot: vi.fn<() => string | undefined>(() => undefined),
  setDockTarget: vi.fn<(slot: string, view?: string) => void>(),
};
const mobile = {
  isNarrowScreen: vi.fn<() => boolean>(() => false),
};

vi.mock("@silverbulletmd/silverbullet/syscalls", () => ({
  datastore,
  editor,
}));
vi.mock("./ui/slots.ts", () => slots);
vi.mock("../lib/mobile.ts", () => mobile);

const { createPanelLifecycle } = await import("./panel_lifecycle.ts");
const {
  getColumnWidth,
  getSlotTabs,
  getSplitHeight,
  resetDockLayoutStore,
} = await import("./ui/dock_layout_store.ts");

function makeMetaMap(entries: Record<string, { dock: string; supportedDocks?: string[] }>) {
  return (name: string) => entries[name];
}

beforeEach(() => {
  storeMap.clear();
  vi.clearAllMocks();
  resetDockLayoutStore();
  mobile.isNarrowScreen.mockReturnValue(false);
  slots.focusedSlot.mockReturnValue(undefined);
});

test("restoreDocks opens 4-quadrant split layout and appends configured sibling tabs", async () => {
  const metas = makeMetaMap({
    "std.spaceTree": { dock: "lhs" },
    "obsidian.outline": { dock: "lhs-bottom" },
    "obsidian.backlinks": { dock: "rhs" },
    "obsidian.outlinks": { dock: "rhs" },
    "obsidian.calendar": { dock: "rhs-bottom" },
  });
  const lc = createPanelLifecycle({
    getMeta: metas,
    getDefaultOpens: () => [
      "std.spaceTree",
      "obsidian.outline",
      "obsidian.backlinks",
      "obsidian.outlinks",
      "obsidian.calendar",
    ],
    sidebarDefaultOpen: async () => true,
  });

  await lc.restoreDocks();

  expect(lc.current("lhs")?.view).toBe("std.spaceTree");
  expect(lc.current("lhs-bottom")?.view).toBe("obsidian.outline");
  expect(lc.current("rhs")?.view).toBe("obsidian.backlinks");
  expect(getSlotTabs("rhs")).toEqual([
    "obsidian.backlinks",
    "obsidian.outlinks",
  ]);
  expect(lc.current("rhs-bottom")?.view).toBe("obsidian.calendar");
});

test("dockView moves one tab out of a multi-tab slot leaving sibling open, and hides last tab cleanly", async () => {
  const metas = makeMetaMap({
    "obsidian.backlinks": { dock: "rhs" },
    "obsidian.outlinks": { dock: "rhs" },
    "obsidian.outline": { dock: "lhs-bottom" },
  });
  const lc = createPanelLifecycle({ getMeta: metas });

  await lc.dockView("obsidian.backlinks", "rhs");
  await lc.dockView("obsidian.outlinks", "rhs");
  expect(getSlotTabs("rhs")).toEqual([
    "obsidian.backlinks",
    "obsidian.outlinks",
  ]);

  // Moving outlinks away leaves backlinks open in rhs.
  await lc.dockView("obsidian.outlinks", "lhs-bottom");
  expect(getSlotTabs("rhs")).toEqual(["obsidian.backlinks"]);
  expect(lc.current("rhs")?.view).toBe("obsidian.backlinks");
  expect(getSlotTabs("lhs-bottom")).toEqual(["obsidian.outlinks"]);
  expect(lc.current("lhs-bottom")?.view).toBe("obsidian.outlinks");
  expect(storeMap.get(keyStr(["navigator", "obsidian.outlinks", "open"]))).toBe(
    true,
  );

  // Moving the sole tab out hides rhs without marking it closed.
  slots.hideSlot.mockClear();
  await lc.dockView("obsidian.backlinks", "lhs-bottom");
  expect(slots.hideSlot).toHaveBeenCalledWith("rhs");
  expect(lc.current("rhs")).toBeUndefined();
  expect(getSlotTabs("lhs-bottom")).toEqual([
    "obsidian.outlinks",
    "obsidian.backlinks",
  ]);
  expect(
    storeMap.get(keyStr(["navigator", "obsidian.backlinks", "open"])),
  ).toBe(true);
});

test("resizeColumn and resizeSplit clamp bounds and persist on commit", async () => {
  const metas = makeMetaMap({
    "std.spaceTree": { dock: "lhs" },
    "obsidian.outline": { dock: "lhs-bottom" },
  });
  const lc = createPanelLifecycle({ getMeta: metas });
  await lc.dockView("std.spaceTree", "lhs");
  await lc.dockView("obsidian.outline", "lhs-bottom");

  await lc.resizeColumn("lhs", 700, true);
  expect(getColumnWidth("lhs")).toBe(600);
  expect(storeMap.get(keyStr(["navigator", "column", "lhs", "width"]))).toBe(
    600,
  );

  await lc.resizeSplit("lhs", 40, 700, false);
  expect(getSplitHeight("lhs")).toBe(120);
  expect(
    storeMap.get(keyStr(["navigator", "split", "lhs", "bottomHeight"])),
  ).toBeUndefined();

  await lc.resizeSplit("lhs", 310, 700, true);
  expect(getSplitHeight("lhs")).toBe(310);
  expect(
    storeMap.get(keyStr(["navigator", "split", "lhs", "bottomHeight"])),
  ).toBe(310);
});

test("toggleSide collapses both top and bottom panes and restores tabs intact", async () => {
  const metas = makeMetaMap({
    "obsidian.backlinks": { dock: "rhs" },
    "obsidian.outlinks": { dock: "rhs" },
    "obsidian.calendar": { dock: "rhs-bottom" },
  });
  const lc = createPanelLifecycle({ getMeta: metas });
  await lc.dockView("obsidian.backlinks", "rhs");
  await lc.dockView("obsidian.outlinks", "rhs");
  await lc.dockView("obsidian.calendar", "rhs-bottom");

  expect(await lc.toggleSide("rhs")).toBe("closed");
  expect(lc.current("rhs")).toBeUndefined();
  expect(lc.current("rhs-bottom")).toBeUndefined();

  expect(await lc.toggleSide("rhs")).toBe("opened");
  expect(getSlotTabs("rhs")).toEqual([
    "obsidian.backlinks",
    "obsidian.outlinks",
  ]);
  expect(lc.current("rhs")?.view).toBe("obsidian.outlinks");
  expect(lc.current("rhs-bottom")?.view).toBe("obsidian.calendar");
});

test("applyLayout atomically replaces legacy single-slot layout with 4-quadrant state", async () => {
  const metas = makeMetaMap({
    "std.spaceTree": { dock: "lhs" },
    "obsidian.outline": { dock: "lhs-bottom" },
    "obsidian.inspector": { dock: "rhs" },
    "obsidian.backlinks": { dock: "rhs" },
    "obsidian.outlinks": { dock: "rhs" },
    "obsidian.calendar": { dock: "rhs-bottom" },
  });
  const lc = createPanelLifecycle({ getMeta: metas });
  await lc.dockView("obsidian.inspector", "rhs");

  await lc.applyLayout({
    slots: {
      lhs: { tabs: ["std.spaceTree"], active: "std.spaceTree" },
      "lhs-bottom": { tabs: ["obsidian.outline"], active: "obsidian.outline" },
      rhs: {
        tabs: ["obsidian.backlinks", "obsidian.outlinks"],
        active: "obsidian.backlinks",
      },
      "rhs-bottom": {
        tabs: ["obsidian.calendar"],
        active: "obsidian.calendar",
      },
    },
    widths: { lhs: 260, rhs: 290 },
    splitHeights: { lhs: 260, rhs: 250 },
  });

  expect(lc.current("lhs")?.view).toBe("std.spaceTree");
  expect(lc.current("lhs-bottom")?.view).toBe("obsidian.outline");
  expect(lc.current("rhs")?.view).toBe("obsidian.backlinks");
  expect(getSlotTabs("rhs")).toEqual([
    "obsidian.backlinks",
    "obsidian.outlinks",
  ]);
  expect(lc.current("rhs-bottom")?.view).toBe("obsidian.calendar");
  expect(
    storeMap.get(keyStr(["navigator", "obsidian.inspector", "open"])),
  ).toBe(false);
  expect(getColumnWidth("rhs")).toBe(290);
  expect(getSplitHeight("rhs")).toBe(250);
});
