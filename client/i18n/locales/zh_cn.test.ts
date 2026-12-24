import { beforeEach, describe, expect, test } from "vitest";
import {
  getLocale,
  setLanguageSetting,
  setLocale,
  t,
  tCommandLabel,
  tConfigCategory,
  tConfigEnumOption,
  tConfigOptionLabel,
  tKnownMessage,
  tViewLabel,
  tViewTitle,
} from "../index.ts";
import { EN_BUNDLE, EN_MESSAGES } from "./en.ts";
import { ZH_CN_BUNDLE } from "./zh_cn.ts";

const RAW_KEY_PATTERN =
  /\b(?:i18n|common|topBar|profile|modal|workbench|config|keys|font|theme|layout|overview|maintenance|data|schema(?!\.dateTime\b)|query|code|console|libraries|nav|editor|notify|confirm|settings|ui)\.[a-z][a-zA-Z0-9_.-]+\b/;

function placeholdersOf(text: string): string[] {
  return [...text.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]).sort();
}

function assertNonEmptyClean(value: string, context: string): void {
  expect(value.trim().length, `${context} should not be empty`).toBeGreaterThan(
    0,
  );
  expect(value, `${context} should not leak raw key`).not.toMatch(
    RAW_KEY_PATTERN,
  );
}

beforeEach(() => {
  setLocale("en");
});

describe("zh-CN locale bundle parity and hygiene", () => {
  test("matches every message key and interpolation placeholder", () => {
    const enKeys = Object.keys(EN_MESSAGES).sort();
    const zhKeys = Object.keys(ZH_CN_BUNDLE.messages).sort();
    expect(zhKeys).toEqual(enKeys);
    for (const key of enKeys as (keyof typeof EN_MESSAGES)[]) {
      const enVal = EN_MESSAGES[key];
      const zhVal = ZH_CN_BUNDLE.messages[key];
      assertNonEmptyClean(zhVal, `messages.${key}`);
      expect(placeholdersOf(zhVal), `placeholders for messages.${key}`).toEqual(
        placeholdersOf(enVal),
      );
    }
  });

  test("matches every config category, option, and enum option", () => {
    expect(Object.keys(ZH_CN_BUNDLE.configCategories).sort()).toEqual(
      Object.keys(EN_BUNDLE.configCategories).sort(),
    );
    for (const [name, enEntry] of Object.entries(EN_BUNDLE.configCategories)) {
      const zhEntry = ZH_CN_BUNDLE.configCategories[name];
      assertNonEmptyClean(zhEntry.label, `configCategories.${name}.label`);
      if (enEntry.description !== undefined) {
        expect(zhEntry.description).toBeDefined();
        assertNonEmptyClean(
          zhEntry.description!,
          `configCategories.${name}.description`,
        );
      }
    }

    expect(Object.keys(ZH_CN_BUNDLE.configOptions).sort()).toEqual(
      Object.keys(EN_BUNDLE.configOptions).sort(),
    );
    for (const [path, enEntry] of Object.entries(EN_BUNDLE.configOptions)) {
      const zhEntry = ZH_CN_BUNDLE.configOptions[path];
      assertNonEmptyClean(zhEntry.label, `configOptions.${path}.label`);
      if (enEntry.description !== undefined) {
        expect(zhEntry.description).toBeDefined();
        assertNonEmptyClean(
          zhEntry.description!,
          `configOptions.${path}.description`,
        );
      }
    }

    expect(Object.keys(ZH_CN_BUNDLE.configEnumOptions).sort()).toEqual(
      Object.keys(EN_BUNDLE.configEnumOptions).sort(),
    );
    for (const [key, value] of Object.entries(ZH_CN_BUNDLE.configEnumOptions)) {
      assertNonEmptyClean(value, `configEnumOptions.${key}`);
    }
  });

  test("matches every view entry, action, button, markup group, and CodeMirror phrase", () => {
    expect(Object.keys(ZH_CN_BUNDLE.views).sort()).toEqual(
      Object.keys(EN_BUNDLE.views).sort(),
    );
    for (const [viewName, enView] of Object.entries(EN_BUNDLE.views)) {
      const zhView = ZH_CN_BUNDLE.views[viewName];
      for (const field of [
        "title",
        "label",
        "placeholder",
        "helpText",
        "emptyText",
      ] as const) {
        if (enView[field] !== undefined) {
          expect(zhView[field], `views.${viewName}.${field}`).toBeDefined();
          assertNonEmptyClean(zhView[field]!, `views.${viewName}.${field}`);
        }
      }
      if (enView.segments) {
        expect(Object.keys(zhView.segments ?? {}).sort()).toEqual(
          Object.keys(enView.segments).sort(),
        );
        for (const [seg, enSeg] of Object.entries(enView.segments)) {
          const zhSeg = zhView.segments![seg];
          assertNonEmptyClean(
            zhSeg.label,
            `views.${viewName}.segments.${seg}.label`,
          );
          if (enSeg.placeholder !== undefined) {
            expect(zhSeg.placeholder).toBeDefined();
            assertNonEmptyClean(
              zhSeg.placeholder!,
              `views.${viewName}.segments.${seg}.placeholder`,
            );
          }
          if (enSeg.helpText !== undefined) {
            expect(zhSeg.helpText).toBeDefined();
            assertNonEmptyClean(
              zhSeg.helpText!,
              `views.${viewName}.segments.${seg}.helpText`,
            );
          }
        }
      }
      if (enView.dropdown) {
        expect(zhView.dropdown).toBeDefined();
        if (enView.dropdown.placeholder !== undefined) {
          assertNonEmptyClean(
            zhView.dropdown!.placeholder!,
            `views.${viewName}.dropdown.placeholder`,
          );
        }
        if (enView.dropdown.allLabel !== undefined) {
          assertNonEmptyClean(
            zhView.dropdown!.allLabel!,
            `views.${viewName}.dropdown.allLabel`,
          );
        }
        if (enView.dropdown.options) {
          expect(Object.keys(zhView.dropdown!.options ?? {}).sort()).toEqual(
            Object.keys(enView.dropdown.options).sort(),
          );
          for (const [opt, val] of Object.entries(zhView.dropdown!.options!)) {
            assertNonEmptyClean(
              val,
              `views.${viewName}.dropdown.options.${opt}`,
            );
          }
        }
      }
    }

    for (const mapName of [
      "viewActions",
      "actionButtons",
      "markupButtons",
      "markupGroups",
      "codeMirrorPhrases",
    ] as const) {
      expect(Object.keys(ZH_CN_BUNDLE[mapName]).sort(), mapName).toEqual(
        Object.keys(EN_BUNDLE[mapName]).sort(),
      );
      for (const [key, val] of Object.entries(ZH_CN_BUNDLE[mapName])) {
        assertNonEmptyClean(val, `${mapName}.${key}`);
      }
    }

    for (const [cmd, val] of Object.entries(ZH_CN_BUNDLE.commandLabels)) {
      assertNonEmptyClean(val, `commandLabels.${cmd}`);
    }
    for (const [msg, val] of Object.entries(ZH_CN_BUNDLE.knownMessages)) {
      assertNonEmptyClean(val, `knownMessages.${msg}`);
    }
  });

  test("switches cleanly between en and zh-CN including knownMessages and commands", () => {
    expect(getLocale()).toBe("en");
    expect(t("common.cancel")).toBe("Cancel");
    expect(tCommandLabel("Page: Delete")).toBeUndefined();
    expect(tKnownMessage("Are you sure you would like to delete index?")).toBe(
      "Are you sure you would like to delete index?",
    );

    setLanguageSetting("zh-CN");
    expect(getLocale()).toBe("zh-CN");
    expect(t("common.cancel")).toBe("取消");
    expect(t("common.ok")).toBe("确定");
    expect(tConfigCategory("Appearance")).toBe("外观");
    expect(tConfigOptionLabel("language", "Language")).toBe("语言");
    expect(tConfigEnumOption("language", "auto")).toBe("自动（跟随浏览器）");
    expect(tViewTitle("std.commands", "Commands")).toBe("命令");
    expect(tViewLabel("std.commands", "Run")).toBe("运行");
    expect(tCommandLabel("Page: Delete")).toBe("页面：删除");
    expect(tKnownMessage("Are you sure you would like to delete index?")).toBe(
      "确定要删除「index」吗？",
    );
    expect(tKnownMessage("Rename index to:")).toBe("将「index」重命名为：");
    expect(tKnownMessage("Done with page index!")).toBe("页面索引重建完成。");
    expect(tKnownMessage("Uploaded photo.png")).toBe("已上传 photo.png");
    expect(tKnownMessage("add attribute")).toBe("添加属性");
    expect(tKnownMessage("Delete Notes/Old?")).toBe("确定要删除「Notes/Old」吗？");
    expect(t("overview.documents")).toBe("文档");
    expect(t("overview.topTags")).toBe("常用标签");
    expect(t("overview.runtime")).toBe("运行环境");
    expect(t("overview.version")).toBe("版本");
    expect(t("editor.objectForm.addAttribute")).toBe("+ 添加属性");
    expect(t("editor.frontmatterLabel")).toBe("页面属性");
    expect(tCommandLabel("Workbench: Overview")).toBe("工作台：概览");

    setLanguageSetting("en");
    expect(getLocale()).toBe("en");
    expect(t("common.cancel")).toBe("Cancel");
    expect(tConfigCategory("Appearance")).toBe("Appearance");
    expect(tCommandLabel("Page: Delete")).toBeUndefined();
  });
});
