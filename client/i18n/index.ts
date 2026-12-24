import { useEffect, useState } from "preact/hooks";
import {
  EN_BUNDLE,
  type LocaleBundle,
  type TranslationKey,
} from "./locales/en.ts";
import { ZH_CN_BUNDLE } from "./locales/zh_cn.ts";

export type {
  ConfigCategoryEntry,
  ConfigOptionEntry,
  KnownMessagePattern,
  LocaleBundle,
  TranslationKey,
  ViewTranslationEntry,
} from "./locales/en.ts";

export type LocaleCode = "en" | "zh-CN";
export type LanguageSetting = "auto" | LocaleCode;
export type TranslationParams = Record<string, string | number>;

const LOCALE_BUNDLES: Partial<Record<LocaleCode, LocaleBundle>> = {
  en: EN_BUNDLE,
  "zh-CN": ZH_CN_BUNDLE,
};

let activeLocale: LocaleCode = "en";
const listeners = new Set<() => void>();

export function getRegisteredLocale(
  locale: LocaleCode,
): LocaleBundle | undefined {
  return LOCALE_BUNDLES[locale];
}

export function unregisterLocale(locale: LocaleCode): void {
  if (locale === "en") return;
  delete LOCALE_BUNDLES[locale];
}

export function registerLocale(locale: LocaleCode, bundle: LocaleBundle): void {
  LOCALE_BUNDLES[locale] = bundle;
}

export function isLocaleAvailable(locale: LocaleCode): boolean {
  return locale in LOCALE_BUNDLES;
}

function normalizeTag(tag: string): LocaleCode | undefined {
  const lower = tag.trim().toLowerCase();
  if (lower === "en" || lower.startsWith("en-")) return "en";
  if (
    lower === "zh" ||
    lower === "zh-cn" ||
    lower === "zh-hans" ||
    lower.startsWith("zh-hans-") ||
    lower === "zh-sg"
  ) {
    return "zh-CN";
  }
  return undefined;
}

/**
 * Resolves a configured `language` value (`"auto" | "en" | "zh-CN"`) to a
 * concrete locale code, falling back safely to `"en"`.
 */
export function resolveLocale(
  setting: unknown,
  navigatorLanguages?: readonly string[],
): LocaleCode {
  if (typeof setting === "string") {
    const trimmed = setting.trim();
    if (trimmed && trimmed.toLowerCase() !== "auto") {
      return normalizeTag(trimmed) ?? "en";
    }
  }
  const langs =
    navigatorLanguages ??
    (typeof navigator !== "undefined"
      ? navigator.languages?.length
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : []
      : []);
  for (const tag of langs) {
    const matched = normalizeTag(tag);
    if (matched) return matched;
  }
  return "en";
}

export function getLocale(): LocaleCode {
  return activeLocale;
}

export function setLocale(locale: LocaleCode): void {
  const next: LocaleCode = locale === "zh-CN" ? "zh-CN" : "en";
  if (next === activeLocale) return;
  activeLocale = next;
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = next;
  }
  for (const listener of listeners) {
    listener();
  }
}

export function setLanguageSetting(
  setting: unknown,
  navigatorLanguages?: readonly string[],
): LocaleCode {
  const resolved = resolveLocale(setting, navigatorLanguages);
  setLocale(resolved);
  return resolved;
}

export function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Subscribes a Preact component to locale changes. */
export function useLocale(): LocaleCode {
  const [locale, setState] = useState<LocaleCode>(activeLocale);
  useEffect(() => {
    setState(activeLocale);
    return subscribeLocale(() => setState(activeLocale));
  }, []);
  return locale;
}

/** Single-pass `{param}` interpolation that never interprets `$` replacements. */
export function interpolate(
  template: string,
  params?: TranslationParams,
): string {
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : match,
  );
}

function activeBundle(): LocaleBundle {
  return LOCALE_BUNDLES[activeLocale] ?? EN_BUNDLE;
}

/** Looks up a message in the active locale, falling back cleanly to `en`. */
export function t(key: TranslationKey, params?: TranslationParams): string {
  const bundle = activeBundle();
  const template = bundle.messages[key] ?? EN_BUNDLE.messages[key];
  return interpolate(template, params);
}

/** Safe helper for dynamic keys that guarantees `fallback` instead of raw keys. */
export function tRaw(
  key: string,
  fallback: string,
  params?: TranslationParams,
): string {
  const bundle = activeBundle();
  const template =
    (bundle.messages as Record<string, string>)[key] ??
    (EN_BUNDLE.messages as Record<string, string>)[key] ??
    fallback;
  return interpolate(template, params);
}

export function tConfigCategory(name: string): string {
  return (
    activeBundle().configCategories[name]?.label ??
    EN_BUNDLE.configCategories[name]?.label ??
    name
  );
}

export function tConfigCategoryDescription(
  name: string,
  fallback?: string,
): string | undefined {
  return (
    activeBundle().configCategories[name]?.description ??
    EN_BUNDLE.configCategories[name]?.description ??
    fallback
  );
}

export function tConfigOptionLabel(path: string, fallback: string): string {
  return (
    activeBundle().configOptions[path]?.label ??
    EN_BUNDLE.configOptions[path]?.label ??
    fallback
  );
}

export function tConfigOptionDescription(
  path: string,
  fallback?: string,
): string | undefined {
  return (
    activeBundle().configOptions[path]?.description ??
    EN_BUNDLE.configOptions[path]?.description ??
    fallback
  );
}

export function tConfigEnumOption(path: string, value: string): string {
  const key = `${path}:${value}`;
  return (
    activeBundle().configEnumOptions[key] ??
    EN_BUNDLE.configEnumOptions[key] ??
    value
  );
}

export function tViewTitle(viewName: string, fallback: string): string {
  return (
    activeBundle().views[viewName]?.title ??
    EN_BUNDLE.views[viewName]?.title ??
    fallback
  );
}

export function tViewLabel(viewName: string, fallback: string): string {
  return (
    activeBundle().views[viewName]?.label ??
    EN_BUNDLE.views[viewName]?.label ??
    fallback
  );
}

export function tViewPlaceholder(
  viewName: string,
  segment?: string,
  fallback?: string,
): string | undefined {
  const active = activeBundle().views[viewName];
  const en = EN_BUNDLE.views[viewName];
  if (segment) {
    const segVal =
      active?.segments?.[segment]?.placeholder ??
      en?.segments?.[segment]?.placeholder;
    if (segVal !== undefined) return segVal;
  }
  return active?.placeholder ?? en?.placeholder ?? fallback;
}

export function tViewHelpText(
  viewName: string,
  segment?: string,
  fallback?: string,
): string | undefined {
  const active = activeBundle().views[viewName];
  const en = EN_BUNDLE.views[viewName];
  if (segment) {
    const segVal =
      active?.segments?.[segment]?.helpText ??
      en?.segments?.[segment]?.helpText;
    if (segVal !== undefined) return segVal;
  }
  return active?.helpText ?? en?.helpText ?? fallback;
}

export function tViewSegment(viewName: string, segment: string): string {
  return (
    activeBundle().views[viewName]?.segments?.[segment]?.label ??
    EN_BUNDLE.views[viewName]?.segments?.[segment]?.label ??
    segment
  );
}

export function tViewDropdownPlaceholder(
  viewName: string,
  fallback?: string,
): string | undefined {
  return (
    activeBundle().views[viewName]?.dropdown?.placeholder ??
    EN_BUNDLE.views[viewName]?.dropdown?.placeholder ??
    fallback
  );
}

export function tViewDropdownAllLabel(
  viewName: string,
  fallback?: string,
): string | undefined {
  return (
    activeBundle().views[viewName]?.dropdown?.allLabel ??
    EN_BUNDLE.views[viewName]?.dropdown?.allLabel ??
    fallback
  );
}

export function tViewDropdownOption(viewName: string, label: string): string {
  return (
    activeBundle().views[viewName]?.dropdown?.options?.[label] ??
    EN_BUNDLE.views[viewName]?.dropdown?.options?.[label] ??
    label
  );
}

export function tViewAction(label: string): string {
  return (
    activeBundle().viewActions[label] ?? EN_BUNDLE.viewActions[label] ?? label
  );
}

export function tActionButtonDescription(description: string): string {
  return (
    activeBundle().actionButtons[description] ??
    EN_BUNDLE.actionButtons[description] ??
    description
  );
}

export function tMarkupButtonLabel(label: string): string {
  return (
    activeBundle().markupButtons[label] ??
    EN_BUNDLE.markupButtons[label] ??
    label
  );
}

export function tMarkupGroup(group: string): string {
  return (
    activeBundle().markupGroups[group] ?? EN_BUNDLE.markupGroups[group] ?? group
  );
}

export function tCommandLabel(commandName: string): string | undefined {
  if (activeLocale === "en") return undefined;
  return activeBundle().commandLabels[commandName];
}

export function tCodeMirrorPhrases(): Record<string, string> {
  return {
    ...EN_BUNDLE.codeMirrorPhrases,
    ...activeBundle().codeMirrorPhrases,
  };
}

/**
 * Translates known built-in plug/system English dialogs and notifications
 * without modifying plug APIs or Space Lua contracts. No-op under `en`.
 */
export function tKnownMessage(text: string): string {
  if (activeLocale === "en" || !text) return text;
  const bundle = activeBundle();
  const exact = bundle.knownMessages[text];
  if (exact !== undefined) return exact;
  for (const pattern of bundle.knownPatterns) {
    const match = text.match(pattern.match);
    if (match) {
      return pattern.format(...match.slice(1));
    }
  }
  return text;
}
