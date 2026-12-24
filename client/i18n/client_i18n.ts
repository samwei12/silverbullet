import type { Config } from "../config.ts";
import { type LocaleCode, resolveLocale, setLocale } from "./index.ts";

function localeCacheKey(): string {
  const base =
    typeof document !== "undefined" && document.baseURI
      ? document.baseURI
      : "/";
  return `sb.locale:${base}`;
}

/**
 * Applies the last resolved locale before Space Lua boots, preventing a flash
 * of the wrong language on reload.
 */
export function applyCachedLocale(): LocaleCode {
  try {
    const cached = localStorage.getItem(localeCacheKey());
    const locale = resolveLocale(cached ?? "en");
    setLocale(locale);
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = locale;
    }
    return locale;
  } catch {
    return "en";
  }
}

/**
 * Syncs the active locale from the loaded Space Lua `language` config value
 * and caches it per space for subsequent boots.
 */
export function syncLocaleFromConfig(config: Config): LocaleCode {
  const setting = config.get<string>("language", "en");
  const locale = resolveLocale(setting);
  setLocale(locale);
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = locale;
  }
  try {
    localStorage.setItem(localeCacheKey(), locale);
  } catch {
    // Ignore storage quota/privacy mode failures.
  }
  return locale;
}
