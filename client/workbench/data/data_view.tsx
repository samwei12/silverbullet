import { useEffect, useRef, useState } from "preact/hooks";
import { CONFIG_PATH } from "../../config_management/config_page.ts";
import { t, useLocale } from "../../i18n/index.ts";
import { ResizeHandle } from "../../../plug-api/ui/resize_handle.tsx";
import { SegmentedControl } from "../../../plug-api/ui/segmented_control.tsx";
import { QueryPane } from "../query/query_pane.tsx";
import { pickSource, START_SOURCE } from "../query/query_source.ts";
import { useModel } from "../shared/use_model.ts";
import type { TabProps } from "../tab.ts";
import { useWorkbenchTarget } from "../workbench_target.ts";
import type { DataViewKind } from "./data_model.ts";
import { pinnedTags, savePins, togglePin } from "./pins.ts";
import { SchemaView } from "./schema/schema_view.tsx";
import { sourceForEntry, tagOfSource } from "./sources.ts";
import { allEntries, type TagListEntry } from "./tag_list.ts";
import { TagIcon, TagListView } from "./tag_list_view.tsx";

const VIEWS: { view: DataViewKind; label: string; tooltip: string }[] = [
  { view: "objects", label: "Objects", tooltip: "Browse and query objects" },
  { view: "schema", label: "Schema", tooltip: "The tag's attributes" },
];

/**
 * The Data tab: the tag list, and for the selected tag its objects (the
 * query builder) or its schema. It follows the models for the whole tab, so
 * the views inside re-render with it.
 */
export function DataView({
  client,
  session,
  builder,
  data,
  schemas,
  focusTarget,
}: TabProps) {
  useLocale();
  useModel(data);
  useModel(builder);
  // Loaded while the tab is, so Declare works from the Objects view too
  useModel(schemas);
  const [phrase, setPhrase] = useState("");
  const filterRef = useRef<HTMLInputElement>(null);
  const entries = data.tags ? allEntries(data.tags) : [];
  const entry = entries.find((e) => e.name === data.selected);
  const m = builder.model;
  // Pins are saved to the config page
  const writable = client.writeAccess(CONFIG_PATH).writable;

  useEffect(
    () => (filterRef.current ? focusTarget(filterRef.current) : undefined),
    [focusTarget],
  );

  useWorkbenchTarget("Data", (t) => data.showView(t.view));

  useEffect(() => {
    if (!builder.model) void pickSource(client, builder, START_SOURCE);
  }, [client]);

  // The list follows the builder's source…
  const sourceTag = m ? tagOfSource(m.source) : null;
  useEffect(() => {
    if (sourceTag && sourceTag !== data.selected) data.select(sourceTag);
  }, [sourceTag]);

  // …and in the Objects view, the builder follows the list
  useEffect(() => {
    // Read live: the effect above may have just selected the source's tag,
    // as when a query opens while the Schema view shows
    const selected = entries.find((e) => e.name === data.selected);
    if (data.view !== "objects" || !selected || sourceTag === selected.name) {
      return;
    }
    void pickSource(client, builder, sourceForEntry(selected));
  }, [data.selected, data.view, entry?.name]);

  const pick = (e: TagListEntry) => data.select(e.name);
  const togglePinned = (name: string) => {
    savePins(togglePin(pinnedTags(client.config), name)).catch((e) =>
      client.ui.flashNotification(
        t("data.pinFailed", { name, message: e.message }),
        "error",
      ),
    );
  };

  const label = !entry
    ? data.selected
    : entry.builtIn || entry.data
      ? entry.name
      : `#${entry.name}`;
  const state = !entry
    ? ""
    : entry.builtIn
      ? t("data.builtInSchema")
      : entry.defined
        ? t("data.schemaDefined")
        : t("data.noSchema");

  const localizedViews = VIEWS.map((v) => ({
    ...v,
    label: t(`data.${v.view}`),
    tooltip: t(`data.${v.view}Tooltip`),
  }));

  return (
    <div className="sb-workbench sb-wbq-root">
      <div
        className="sb-wb-query"
        style={{
          "--sb-wbd-list-width": `${data.listWidth}px`,
          "--sb-wbd-clauses-width": `${data.clausesWidth}px`,
        }}
      >
        <TagListView
          data={data}
          phrase={phrase}
          setPhrase={setPhrase}
          filterRef={filterRef}
          onPick={pick}
          onTogglePin={togglePinned}
          pinned={pinnedTags(client.config)}
          writable={writable}
        />
        <div className="sb-wbd-main">
          <ResizeHandle
            label={t("data.resizeTagList")}
            className="sb-wbd-resize-list"
            size={() => data.listWidth}
            onResize={(w, commit) => data.setWidth("list", w, commit)}
            onReset={() => data.resetWidth("list")}
          />
          <div className="sb-wbd-header">
            <TagIcon icon={entry?.icon ?? "tag"} />
            <span className="sb-wbd-title">{label}</span>
            {entry ? (
              <span className="sb-wbd-meta">
                {t(entry.count === 1 ? "data.objectOne" : "data.objectMany", {
                  count: entry.count,
                })}{" "}
                ·{" "}
                <button
                  type="button"
                  className="sb-wbq-link"
                  title={t("data.showTagSchema")}
                  onClick={() => data.showView("schema")}
                >
                  {state}
                </button>
              </span>
            ) : null}
            <span className="sb-wbq-spacer" />
            <SegmentedControl
              items={localizedViews}
              activeIndex={VIEWS.findIndex((v) => v.view === data.view)}
              onPick={(i) => data.showView(VIEWS[i].view)}
              ariaLabel={t("data.viewLabel")}
            />
          </div>
          <label className="sb-wbq-tagpick">
            <span>{t("data.tagLabel")}</span>
            <select
              className="sb-select"
              value={data.selected}
              onChange={(e) => data.select(e.currentTarget.value)}
            >
              {entries.map((e) => (
                <option key={e.name} value={e.name}>
                  {e.name}
                </option>
              ))}
            </select>
          </label>
          {data.view === "objects" ? (
            <QueryPane
              client={client}
              session={session}
              builder={builder}
              entries={entries}
              label={label}
              onOpenTag={(tag) => data.select(tag)}
              clausesHandle={
                <ResizeHandle
                  label={t("data.resizeQueryEditor")}
                  className="sb-wbd-resize-clauses"
                  size={() => data.clausesWidth}
                  onResize={(w, commit) => data.setWidth("clauses", w, commit)}
                  onReset={() => data.resetWidth("clauses")}
                />
              }
            />
          ) : (
            <SchemaView
              client={client}
              data={data}
              schemas={schemas}
              builder={builder}
              entry={entry}
              showObjects={async () => {
                if (entry)
                  await pickSource(client, builder, sourceForEntry(entry));
                data.showView("objects");
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
