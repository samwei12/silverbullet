import { moveByRename } from "../../navigator/move_by_rename.ts";
import {
  applyLayout,
  defineView,
  focusPanel,
  moveDock,
  openView,
  pickView,
  restoreDocks,
  selectTab,
  toggleSide,
} from "../../navigator/navigator.ts";
import { toJS } from "../../navigator/view_spec.ts";
import { newView } from "../../navigator/view_value.ts";
import type { SysCallMapping } from "../system.ts";

export function navigatorSyscalls(): SysCallMapping {
  const viewSyscalls: SysCallMapping = {
    "view.open": {
      callback: (_ctx, name: string, opts?: any) => {
        return openView(name, opts);
      },
      description: "Opens a navigator view by name.",
      parameters: [
        { name: "name", type: "string", description: "View name." },
        {
          name: "opts",
          type: "table",
          description:
            "Optional segment, phrase, dropdown, focus and quiet flags.",
          optional: true,
        },
      ],
      returns: [
        { type: "boolean", description: "Whether the view actually opened." },
      ],
      examples: [{ code: 'view.open("std.spaceTree")' }],
    },
    "view.focus": {
      callback: (_ctx, slot?: string) => focusPanel(slot),
      description:
        "Returns focus to an open navigator panel's input, keeping its current selection.",
      parameters: [
        {
          name: "slot",
          type: "string",
          description:
            "Which panel: modal, lhs, rhs or bhs. Defaults to any open one.",
          optional: true,
        },
      ],
      returns: [
        { type: "boolean", description: "Whether a panel was there to focus." },
      ],
      examples: [{ code: 'view.focus("rhs")' }],
    },
    "view.moveDock": {
      callback: (_ctx, name: string, dock: string) => moveDock(name, dock),
      description: "Moves a navigator view into another dock slot.",
      parameters: [
        { name: "name", type: "string", description: "View name." },
        {
          name: "dock",
          type: "string",
          description:
            "Target dock: lhs, lhs-bottom, rhs, rhs-bottom, bhs, modal, page-top or page-bottom.",
        },
      ],
    },
    "view.selectTab": {
      callback: (_ctx, slot: string, name: string) => selectTab(slot, name),
      description: "Selects a tab inside a multi-tab dock slot.",
      parameters: [
        { name: "slot", type: "string", description: "Dock slot." },
        { name: "name", type: "string", description: "View name." },
      ],
      returns: [{ type: "boolean", description: "Whether it switched." }],
    },
    "view.toggleSide": {
      callback: (
        _ctx,
        side: string,
        fallbackTop?: string,
        fallbackBottom?: string,
      ) => {
        if (side !== "lhs" && side !== "rhs") {
          throw new Error('view.toggleSide: side must be "lhs" or "rhs"');
        }
        return toggleSide(side, fallbackTop, fallbackBottom);
      },
      description:
        "Collapses or restores both top and bottom panes of a sidebar column.",
      parameters: [
        { name: "side", type: "string", description: '"lhs" or "rhs".' },
        {
          name: "fallbackTop",
          type: "string",
          description: "View to open in top slot if no snapshot exists.",
          optional: true,
        },
        {
          name: "fallbackBottom",
          type: "string",
          description: "View to open in bottom slot if no snapshot exists.",
          optional: true,
        },
      ],
      returns: [
        { type: "string", description: '"opened" or "closed".' },
      ],
    },
    "view.restoreDocks": {
      callback: () => restoreDocks(),
      description: "Restores persisted window docks, tabs and split sizes.",
    },
    "view.applyLayout": {
      callback: (_ctx, spec: any) => {
        const plain = toJS(spec);
        if (!plain || typeof plain !== "object") {
          throw new Error("view.applyLayout: spec must be a table");
        }
        return applyLayout(plain);
      },
      description:
        "Atomically applies a dock layout (slots with tabs, column widths, split heights).",
      parameters: [
        { name: "spec", type: "table", description: "Layout descriptor." },
      ],
    },
    "view.moveByRename": {
      callback: (_ctx, obj: any, newName: string) => {
        return moveByRename(obj, newName);
      },
      description:
        "Renames the page, document or folder an object stands for -- the default `onMove` for space-backed views.",
      parameters: [
        { name: "obj", type: "table", description: "The row's object." },
        { name: "newName", type: "string", description: "New name." },
      ],
      examples: [{ code: "onMove = view.moveByRename" }],
    },
    "lua:widget.newLive": {
      callback: (_ctx, spec: any) => newView(spec),
      description:
        "Internal: builds a live widget for `widget.new` when its spec has `source` or `content`. Call `widget.new` instead.",
      parameters: [
        {
          name: "spec",
          type: "table",
          description: "A `widget.new` spec with `source` or `content`.",
        },
      ],
      returns: [{ type: "table", description: "The live widget value." }],
    },
    "lua:view.define": {
      callback: (_ctx, spec: any) => {
        return defineView(spec);
      },
      description:
        "Registers a navigator view, and optionally a command that opens it. Rejects a bad spec at definition time.",
      parameters: [
        {
          name: "spec",
          type: "table",
          description: "View definition; see the Navigator API docs.",
        },
      ],
      examples: [
        {
          code: 'view.define {\n  name = "myView",\n  source = function() return {} end,\n  onSelect = function(obj) editor.navigate(obj.ref) end,\n}',
        },
      ],
    },
    "lua:view.pick": {
      callback: (_ctx, spec: any) => {
        return pickView(spec);
      },
      description:
        "Opens a one-shot picker over the supplied source and returns the object picked (or nil).",
      parameters: [
        {
          name: "spec",
          type: "table",
          description:
            "Picker definition; a view.define spec minus its name and chrome.",
        },
      ],
      returns: [{ description: "The picked object, or nil." }],
      examples: [
        {
          code: 'local picked = view.pick { source = function() return { { name = "One" } } end }',
        },
      ],
    },
  };

  return {
    ...viewSyscalls,
    ...aliasNamespace(viewSyscalls, "view", "navigator"),
  };
}

function aliasNamespace(
  mapping: SysCallMapping,
  from: string,
  to: string,
): SysCallMapping {
  const aliased: SysCallMapping = {};
  for (const [name, definition] of Object.entries(mapping)) {
    const isLuaNative = name.startsWith("lua:");
    const cleanName = isLuaNative ? name.slice("lua:".length) : name;
    if (!cleanName.startsWith(`${from}.`)) continue;
    const aliasedName = `${to}.${cleanName.slice(from.length + 1)}`;
    aliased[isLuaNative ? `lua:${aliasedName}` : aliasedName] = definition;
  }
  return aliased;
}
