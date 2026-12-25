import { expect, test } from "vitest";
import { type DockDropRects, hitTestDockDrop } from "./dock_drag.tsx";

const rect = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
  width,
  height,
});

const viewport = { width: 1440, height: 900 };

test("hitTestDockDrop splits unsplit sidebar when dropped in bottom 38%", () => {
  const rects: DockDropRects = {
    lhs: rect(0, 48, 260, 852),
    rhs: rect(1180, 48, 260, 852),
    main: rect(0, 48, 1440, 852),
  };

  expect(hitTestDockDrop(120, 200, viewport, rects)).toEqual({
    slot: "lhs",
    mode: "tab",
  });
  expect(hitTestDockDrop(120, 760, viewport, rects)).toEqual({
    slot: "lhs-bottom",
    mode: "split",
  });
  expect(hitTestDockDrop(1280, 200, viewport, rects)).toEqual({
    slot: "rhs",
    mode: "tab",
  });
  expect(hitTestDockDrop(1280, 760, viewport, rects)).toEqual({
    slot: "rhs-bottom",
    mode: "split",
  });
});

test("hitTestDockDrop targets tab mode when both top and bottom panes are open", () => {
  const rects: DockDropRects = {
    lhs: rect(0, 48, 260, 560),
    lhsBottom: rect(0, 614, 260, 286),
    rhs: rect(1180, 48, 260, 560),
    rhsBottom: rect(1180, 614, 260, 286),
    bhs: rect(260, 680, 920, 220),
    main: rect(0, 48, 1440, 852),
  };

  expect(hitTestDockDrop(100, 580, viewport, rects)).toEqual({
    slot: "lhs",
    mode: "tab",
  });
  expect(hitTestDockDrop(100, 700, viewport, rects)).toEqual({
    slot: "lhs-bottom",
    mode: "tab",
  });
  expect(hitTestDockDrop(1250, 700, viewport, rects)).toEqual({
    slot: "rhs-bottom",
    mode: "tab",
  });
  expect(hitTestDockDrop(600, 750, viewport, rects)).toEqual({
    slot: "bhs",
    mode: "tab",
  });
});

test("hitTestDockDrop hits closed edge zones when sidebars and bottom dock are hidden", () => {
  const rects: DockDropRects = {
    main: rect(0, 48, 1440, 852),
  };

  expect(hitTestDockDrop(24, 200, viewport, rects)).toEqual({
    slot: "lhs",
    mode: "split",
  });
  expect(hitTestDockDrop(24, 700, viewport, rects)).toEqual({
    slot: "lhs-bottom",
    mode: "split",
  });
  expect(hitTestDockDrop(1420, 200, viewport, rects)).toEqual({
    slot: "rhs",
    mode: "split",
  });
  expect(hitTestDockDrop(1420, 700, viewport, rects)).toEqual({
    slot: "rhs-bottom",
    mode: "split",
  });
  expect(hitTestDockDrop(700, 880, viewport, rects)).toEqual({
    slot: "bhs",
    mode: "split",
  });
  expect(hitTestDockDrop(700, 400, viewport, rects)).toBeUndefined();
});
