// @vitest-environment happy-dom

import type { Path } from "@silverbulletmd/silverbullet/lib/ref";
import { createElement, render } from "preact";
import { act } from "preact/test-utils";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setLocale } from "../../../i18n/index.ts";
import { moveDock } from "../../navigator.ts";
import { ViewActionsMenu } from "./view_actions_menu.tsx";

vi.mock("../../navigator.ts", () => ({
  moveDock: vi.fn(async () => {}),
}));

beforeEach(() => {
  setLocale("en");
  vi.mocked(moveDock).mockClear();
});

afterEach(() => {
  document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  document.body.replaceChildren();
  setLocale("en");
});

const definition = {
  path: "Test/Page.md" as Path,
  details: { type: "position" as const, pos: 7 },
};

function mount(props: Parameters<typeof ViewActionsMenu>[0]) {
  const host = document.createElement("div");
  document.body.append(host);
  void act(() => render(createElement(ViewActionsMenu, props), host));
  return host;
}

const items = () =>
  [...document.querySelectorAll("[role=menuitem]")].map((i) => i.textContent);

test("a view with no actions has no ⋯ button", () => {
  const host = mount({ client: { navigate: vi.fn() } });
  expect(host.querySelector("button")).toBeNull();
});

test("the ⋯ menu offers Go to definition, then Copy as Markdown", () => {
  const navigate = vi.fn(async () => {});
  const copy = vi.fn(async () => {});
  const host = mount({ client: { navigate }, definition, copy });
  host.querySelector<HTMLButtonElement>("button")!.click();
  expect(items()).toEqual(["Go to definition", "Copy as Markdown"]);
  document.querySelector<HTMLButtonElement>('[data-action="copy"]')!.click();
  expect(copy).toHaveBeenCalledOnce();
  expect(document.querySelector("[role=menu]")).toBeNull();
  host.querySelector<HTMLButtonElement>("button")!.click();
  document
    .querySelector<HTMLButtonElement>('[data-action="definition"]')!
    .click();
  expect(navigate).toHaveBeenCalledWith(definition);
});

test("only the actions a view has are offered", () => {
  const host = mount({ client: { navigate: vi.fn() }, copy: vi.fn() });
  host.querySelector<HTMLButtonElement>("button")!.click();
  expect(items()).toEqual(["Copy as Markdown"]);
});

test("unmounting closes an open ⋯ menu", () => {
  const host = mount({ client: { navigate: vi.fn() }, definition });
  host.querySelector<HTMLButtonElement>("button")!.click();
  expect(document.querySelector("[role=menu]")).not.toBeNull();
  void act(() => render(null, host));
  expect(document.querySelector("[role=menu]")).toBeNull();
});

test("dock placement items appear in the ⋯ menu for multi-dock panels", () => {
  const host = mount({
    client: { navigate: vi.fn() },
    dock: {
      name: "std.spaceTree",
      current: "lhs",
      supported: ["lhs", "rhs", "bhs", "modal"],
    },
  });
  host.querySelector<HTMLButtonElement>("button")!.click();
  expect(items()).toEqual([
    "Left sidebar",
    "Right sidebar",
    "Bottom panel",
    "Modal window",
  ]);
  expect(document.querySelector(".sb-widget-menu-info")?.textContent).toBe(
    "Placement",
  );
  expect(document.querySelector(".sb-widget-menu-separator")).toBeNull();
  expect(
    document
      .querySelector('[data-action="dock:lhs"]')
      ?.classList.contains("sb-dock-menu-current"),
  ).toBe(true);

  document
    .querySelector<HTMLButtonElement>('[data-action="dock:lhs"]')!
    .click();
  expect(moveDock).not.toHaveBeenCalled();

  host.querySelector<HTMLButtonElement>("button")!.click();
  document
    .querySelector<HTMLButtonElement>('[data-action="dock:rhs"]')!
    .click();
  expect(moveDock).toHaveBeenCalledWith("std.spaceTree", "rhs");
  expect(document.querySelector("[role=menu]")).toBeNull();
});

test("single-dock panels omit the ⋯ menu unless another action is present", () => {
  const host = mount({
    client: { navigate: vi.fn() },
    dock: {
      name: "custom.view",
      current: "rhs",
      supported: ["rhs"],
    },
  });
  expect(host.querySelector("button")).toBeNull();
});

test("copy action and dock placement are separated and localized in zh-CN", () => {
  setLocale("zh-CN");
  const copy = vi.fn(async () => {});
  const host = mount({
    client: { navigate: vi.fn() },
    copy,
    dock: {
      name: "obsidian.inspector",
      current: "rhs",
      supported: ["lhs", "rhs", "bhs"],
    },
  });
  host.querySelector<HTMLButtonElement>("button")!.click();
  expect(document.querySelector(".sb-widget-menu-separator")).not.toBeNull();
  expect(document.querySelector(".sb-widget-menu-info")?.textContent).toBe(
    "停靠位置",
  );
  expect(items()).toEqual([
    "复制为 Markdown",
    "左侧边栏",
    "右侧边栏",
    "底部面板",
  ]);
});

test("docked view items (e.g. space tree actions) share the single ⋯ menu with placement", () => {
  setLocale("zh-CN");
  const collapseAll = vi.fn();
  const expandAll = vi.fn();
  const host = mount({
    client: { navigate: vi.fn() },
    items: [
      {
        kind: "item",
        id: "tree:collapse-all",
        label: "折叠所有文件夹",
        icon: "",
        run: collapseAll,
      },
      {
        kind: "item",
        id: "tree:expand-all",
        label: "展开所有文件夹",
        icon: "",
        disabled: "展开所有文件夹",
        run: expandAll,
      },
    ],
    dock: {
      name: "std.spaceTree",
      current: "lhs",
      supported: ["lhs", "rhs", "bhs", "modal"],
    },
  });
  expect(host.querySelectorAll("button")).toHaveLength(1);
  host.querySelector<HTMLButtonElement>("button")!.click();
  expect(document.querySelector(".sb-widget-menu-separator")).not.toBeNull();
  expect(document.querySelector(".sb-widget-menu-info")?.textContent).toBe(
    "停靠位置",
  );
  expect(items()).toEqual([
    "折叠所有文件夹",
    "展开所有文件夹",
    "左侧边栏",
    "右侧边栏",
    "底部面板",
    "弹窗",
  ]);
  const expandBtn = document.querySelector<HTMLButtonElement>(
    '[data-action="tree:expand-all"]',
  )!;
  expect(expandBtn.getAttribute("aria-disabled")).toBe("true");
  expandBtn.click();
  expect(expandAll).not.toHaveBeenCalled();

  document
    .querySelector<HTMLButtonElement>('[data-action="tree:collapse-all"]')!
    .click();
  expect(collapseAll).toHaveBeenCalledOnce();
  expect(document.querySelector("[role=menu]")).toBeNull();
});
