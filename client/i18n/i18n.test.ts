import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  getLocale,
  getRegisteredLocale,
  interpolate,
  registerLocale,
  resolveLocale,
  setLanguageSetting,
  setLocale,
  subscribeLocale,
  t,
  tConfigCategory,
  tConfigOptionLabel,
  tKnownMessage,
  tRaw,
  tViewLabel,
  tViewSegment,
  unregisterLocale,
} from "./index.ts";
import { EN_BUNDLE } from "./locales/en.ts";

beforeEach(() => {
  setLocale("en");
});

describe("i18n core", () => {
  test("returns exact English strings by default", () => {
    expect(getLocale()).toBe("en");
    expect(t("common.cancel")).toBe("Cancel");
    expect(t("common.ok")).toBe("Ok");
    expect(t("config.section.configuration")).toBe("Configuration");
    expect(t("config.section.keyBindings")).toBe("Key bindings");
  });

  test("interpolates parameters safely without special replacement behavior", () => {
    expect(
      interpolate("Hello {name}, {count} items ({name})", {
        name: "$&{raw}",
        count: 3,
      }),
    ).toBe("Hello $&{raw}, 3 items ($&{raw})");
    expect(interpolate("Missing {keep}", {})).toBe("Missing {keep}");
  });

  test("falls back cleanly to en when active locale misses a key", () => {
    const previous = getRegisteredLocale("zh-CN");
    registerLocale("zh-CN", {
      ...EN_BUNDLE,
      messages: {
        ...EN_BUNDLE.messages,
        "common.cancel": "取消",
      },
      // Simulate a partial bundle missing a key at runtime
      configCategories: {},
    });
    try {
      setLocale("zh-CN");
      expect(t("common.cancel")).toBe("取消");
      expect(tConfigCategory("Appearance")).toBe("Appearance");
      expect(tRaw("settings.nonexistent", "Fallback label")).toBe(
        "Fallback label",
      );
      expect(tKnownMessage("Unmatched custom message")).toBe(
        "Unmatched custom message",
      );
    } finally {
      if (previous) registerLocale("zh-CN", previous);
      else unregisterLocale("zh-CN");
    }
  });

  test("resolves auto, en, zh-CN, and invalid values", () => {
    expect(resolveLocale("en", ["zh-CN"])).toBe("en");
    expect(resolveLocale("zh-CN", ["en-US"])).toBe("zh-CN");
    expect(resolveLocale("auto", ["zh-CN", "en-US"])).toBe("zh-CN");
    expect(resolveLocale("auto", ["zh-Hans-CN"])).toBe("zh-CN");
    expect(resolveLocale("auto", ["en-US"])).toBe("en");
    expect(resolveLocale("auto", ["fr-FR"])).toBe("en");
    expect(resolveLocale("auto", [])).toBe("en");
    expect(resolveLocale(undefined, ["en-US"])).toBe("en");
    expect(resolveLocale("xx-INVALID", ["zh-CN"])).toBe("en");
  });

  test("notifies subscribers only on actual locale change and supports unsubscribe", () => {
    const spy = vi.fn();
    const off = subscribeLocale(spy);
    setLocale("en");
    expect(spy).not.toHaveBeenCalled();
    setLanguageSetting("zh-CN");
    expect(spy).toHaveBeenCalledTimes(1);
    setLocale("zh-CN");
    expect(spy).toHaveBeenCalledTimes(1);
    off();
    setLocale("en");
    expect(spy).toHaveBeenCalledTimes(1);
  });

  test("preserves fallback values for domain lookup helpers", () => {
    expect(tConfigOptionLabel("custom.userOption", "Custom option")).toBe(
      "Custom option",
    );
    expect(tViewSegment("std.spaceTree", "Content")).toBe("Content");
    expect(tViewSegment("custom.view", "MyTab")).toBe("MyTab");
    expect(tViewLabel("std.commands", "Run")).toBe("Run");
    expect(tViewLabel("std.pages", "Open")).toBe("Open");
  });
});

describe("Library/Std/Config.md language schema", () => {
  test("defines language under Appearance with auto, en, zh-CN enum and default en", () => {
    const text = readFileSync(
      resolve("libraries/Library/Std/Config.md"),
      "utf8",
    );
    expect(text).toContain('config.define("language"');
    expect(text).toContain('enum = { "auto", "en", "zh-CN" }');
    expect(text).toContain('default = "en"');
    expect(text).toContain(
      'ui = { category = "Appearance", label = "Language", priority = 6 }',
    );
  });
});
