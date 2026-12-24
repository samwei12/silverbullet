import { useMemo, useState } from "preact/hooks";
import { SegmentedControl } from "../../../plug-api/ui/segmented_control.tsx";
import { t, useLocale } from "../../i18n/index.ts";
import { LuaRuntimeError } from "../../space_lua/runtime.ts";
import type { ScriptRecord } from "../../space_lua.ts";
import { openBlockSource, openRef } from "../shared/action.ts";
import {
  BlockNote,
  BlockRow,
  BlockTable,
  BlockToolbar,
  useBlockFilter,
  useLoad,
} from "../shared/block_ui.tsx";
import {
  errorFrames,
  LuaErrorDetails,
  type OpenTarget,
} from "../shared/lua_error.tsx";
import type { SourceLookup } from "../shared/source_frames.ts";
import { errorMessage } from "../shared/value_preview.ts";
import type { TabProps } from "../tab.ts";
import {
  filterScripts,
  formatLoadTime,
  type ScriptFilter,
  scriptCounts,
  scriptStatusTitle,
} from "./scripts.ts";

const FILTERS: {
  value: ScriptFilter;
  labelKey:
    | "code.filter.all"
    | "code.filter.loaded"
    | "code.filter.lazy"
    | "code.filter.failed"
    | "code.filter.quarantined"
    | "code.filter.boot";
}[] = [
  { value: "all", labelKey: "code.filter.all" },
  { value: "loaded", labelKey: "code.filter.loaded" },
  { value: "lazy", labelKey: "code.filter.lazy" },
  { value: "failed", labelKey: "code.filter.failed" },
  { value: "quarantined", labelKey: "code.filter.quarantined" },
  { value: "boot", labelKey: "code.filter.boot" },
];

/** What rows need besides their record; stable across renders. */
type RowContext = {
  openSource: (record: ScriptRecord) => Promise<void>;
  onOpen: OpenTarget;
  sourceFor: SourceLookup;
};

export function ScriptsView({ client, focusTarget }: TabProps) {
  useLocale();
  const { clientSystem } = client;
  const load = useLoad(clientSystem.spaceLuaEnv);
  const scripts = load?.scripts ?? [];
  const blocks = useBlockFilter(scripts, focusTarget);
  const [filter, setFilter] = useState(0);
  // Status counts follow the picked origin
  const counts = useMemo(
    () => scriptCounts(blocks.fromOrigin),
    [blocks.fromOrigin],
  );
  const visible = useMemo(
    () =>
      filterScripts(blocks.fromOrigin, blocks.phrase, FILTERS[filter].value),
    [blocks.fromOrigin, blocks.phrase, filter],
  );

  const ctx = useMemo(
    (): RowContext => ({
      openSource: (record) =>
        openBlockSource(client, record, "space-lua", load?.scripts ?? []),
      // Script errors point into pages, never into console input
      onOpen: (target) => {
        if (target.kind === "page") void openRef(client, target.ref);
      },
      sourceFor: (ref) => clientSystem.spaceLuaEnv.sourceFor(ref),
    }),
    [client, load],
  );

  return (
    <div className="sb-workbench">
      <BlockToolbar
        filterLabel={t("code.filterScripts")}
        showFromLabel={t("code.showScriptsFrom")}
        filter={blocks}
        onReload={() => void clientSystem.loadLuaScripts()}
      >
        <SegmentedControl
          items={FILTERS.map((f) => ({
            label: `${t(f.labelKey)} ${counts[f.value]}`,
          }))}
          activeIndex={filter}
          onPick={setFilter}
          takeFocus
          ariaLabel={t("code.showScriptsAria")}
        />
      </BlockToolbar>
      <div className="sb-workbench-body">
        {client.bootConfig.disableSpaceLua ? (
          <BlockNote>{t("code.luaDisabled")}</BlockNote>
        ) : !load ? (
          <BlockNote>{t("code.scriptsNotLoaded")}</BlockNote>
        ) : scripts.length === 0 ? (
          <BlockNote>
            {t("code.noLuaBlocksBefore")}
            <code>space-lua</code>
            {t("code.noLuaBlocksAfter")}
          </BlockNote>
        ) : (
          <BlockTable
            label={t("code.scriptsLabel")}
            columns={[
              t("code.colScript"),
              t("code.colPriority"),
              t("code.colLoad"),
            ]}
          >
            {visible.map((r) => (
              <ScriptRow
                key={r.ref}
                record={r}
                label={blocks.labels.get(r.ref) ?? { page: r.ref }}
                ctx={ctx}
              />
            ))}
          </BlockTable>
        )}
      </div>
      {load && scripts.length > 0 ? (
        <div className="sb-wb-footer">
          <span>
            {t(scripts.length === 1 ? "code.scriptOne" : "code.scriptMany", {
              count: scripts.length,
            })}
          </span>
          {(() => {
            const lazyScripts = scripts.filter((s) => s.lazy);
            if (lazyScripts.length === 0) return null;
            const lazyLoaded = lazyScripts.filter(
              (s) => s.status !== "lazy",
            ).length;
            return (
              <span>
                {t("code.lazyCount", {
                  count: lazyScripts.length,
                  loaded: lazyLoaded,
                })}
              </span>
            );
          })()}
          <span>{t("code.msTotal", { ms: Math.round(load.ms) })}</span>
          <span>
            {t("code.loadedAt", {
              time: new Date(load.loadedAt).toLocaleTimeString(),
            })}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function ScriptRow({
  record,
  label,
  ctx,
}: {
  record: ScriptRecord;
  label: { page: string; pos?: number };
  ctx: RowContext;
}) {
  return (
    <>
      <BlockRow
        block={record}
        label={label}
        status={record.status}
        statusTitle={scriptStatusTitle(record)}
        numbers={[record.priority, formatLoadTime(record)]}
        marker={
          record.boot ? (
            <span className="sb-wb-chip" title={t("code.bootTitle")}>
              {t("code.chipBoot")}
            </span>
          ) : record.lazy ? (
            <span
              className="sb-wb-chip"
              title={
                record.status === "lazy"
                  ? t("code.lazyPendingTitle")
                  : t("code.lazyLoadedTitle")
              }
            >
              {record.status === "lazy"
                ? t("code.chipLazy")
                : t("code.chipLazyLoaded")}
            </span>
          ) : null
        }
        onOpen={() => void ctx.openSource(record)}
      />
      {record.status === "failed" ? (
        <div className="sb-wb-block-error" role="row">
          <div role="cell">
            {record.error instanceof LuaRuntimeError ? (
              <LuaErrorDetails
                err={record.error}
                frames={errorFrames(record.error, ctx.sourceFor)}
                onOpen={ctx.onOpen}
              />
            ) : (
              <div className="sb-wb-message">{errorMessage(record.error)}</div>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
