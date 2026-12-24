import type { RefObject } from "preact";
import { iconSvg } from "../../../plug-api/ui/icons/registry.ts";
import { t, useLocale } from "../../i18n/index.ts";
import type { DataModel, DataSection } from "./data_model.ts";
import { allEntries, filterTagList, type TagListEntry } from "./tag_list.ts";

export function TagIcon({ icon }: { icon: string }) {
  const markup = iconSvg(icon) || iconSvg("tag");
  return (
    <span
      className="sb-wbd-icon"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

const SECTIONS: DataSection[] = ["defined", "noSchema", "builtIn"];

/**
 * The Data tab's tag list: pinned tags, then Defined, No schema and Built-in.
 * Filtering narrows every section and opens collapsed ones.
 */
export function TagListView({
  data,
  phrase,
  setPhrase,
  filterRef,
  onPick,
  onTogglePin,
  pinned,
  writable,
}: {
  data: DataModel;
  phrase: string;
  setPhrase: (p: string) => void;
  filterRef: RefObject<HTMLInputElement>;
  onPick: (entry: TagListEntry) => void;
  onTogglePin: (name: string) => void;
  pinned: string[];
  writable: boolean;
}) {
  useLocale();
  const shown = data.tags ? filterTagList(data.tags, phrase) : null;
  const first = shown ? allEntries(shown)[0] : undefined;
  const filtering = phrase.trim() !== "";

  const row = (e: TagListEntry) => {
    const on = e.name === data.selected;
    const isPinned = pinned.includes(e.name);
    return (
      <div key={e.name} className="sb-wbd-row">
        <button
          type="button"
          className={`sb-wbq-tag${on ? " sb-wbq-tag-on" : ""}${e.count === 0 ? " sb-wbd-empty" : ""}`}
          aria-pressed={on}
          onClick={() => onPick(e)}
        >
          <TagIcon icon={e.icon} />
          <span className="sb-wbd-name">{e.name}</span>
          {e.invalid ? (
            <span
              className="sb-wbd-invalid"
              title={t("data.invalidSamplesTitle", { count: e.invalid })}
            >
              ⚠{e.invalid}
            </span>
          ) : null}
          <span className="sb-wbq-count">{e.count}</span>
        </button>
        {writable ? (
          <button
            type="button"
            className={`sb-wbd-pin${isPinned ? " sb-wbd-pin-on" : ""}`}
            aria-label={t(isPinned ? "data.unpin" : "data.pin", {
              name: e.name,
            })}
            title={t(isPinned ? "data.unpinTitle" : "data.pinTitle")}
            onClick={() => onTogglePin(e.name)}
          >
            <TagIcon icon="pin" />
          </button>
        ) : null}
      </div>
    );
  };

  return (
    <nav className="sb-wbq-tags" aria-label={t("data.tagsLabel")}>
      <input
        ref={filterRef}
        type="search"
        className="sb-wbq-tagfilter"
        aria-label={t("data.filterTags")}
        placeholder={t("data.filterTags")}
        value={phrase}
        onInput={(e) => setPhrase(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            if (first) onPick(first);
          } else if (e.key === "Escape" && phrase) {
            // Clears the filter; a second Escape is the panel's
            e.preventDefault();
            e.stopPropagation();
            setPhrase("");
          }
        }}
      />
      {!shown ? (
        <div className="sb-wbq-note sb-wbq-nomatch">
          {data.loadError
            ? t("data.listTagsFailed", { error: data.loadError })
            : t("data.loadingTags")}
        </div>
      ) : (
        <>
          {shown.pinned.map(row)}
          {SECTIONS.map((key) => {
            const list = shown[key];
            const open = filtering || !data.isCollapsed(key);
            return (
              <div key={key} className="sb-wbd-group">
                <button
                  type="button"
                  className="sb-wbd-section"
                  aria-expanded={open}
                  onClick={() => data.toggleSection(key)}
                >
                  <span className="sb-wbd-chevron">
                    <TagIcon icon={open ? "chevron-down" : "chevron-right"} />
                  </span>
                  <span>{t(`data.section.${key}`)}</span>
                </button>
                {open ? list.map(row) : null}
              </div>
            );
          })}
          {!first ? (
            <div className="sb-wbq-note sb-wbq-nomatch">
              {t("data.noTagsMatch")}
            </div>
          ) : null}
        </>
      )}
    </nav>
  );
}
