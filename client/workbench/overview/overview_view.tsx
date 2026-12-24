import { latestOnly } from "@silverbulletmd/silverbullet/lib/async";
import { useCallback, useEffect, useMemo, useState } from "preact/hooks";
import { t, useLocale } from "../../i18n/index.ts";
import { subscribeRefresh } from "../../navigator/page_widget_logic.ts";
import { expandRefreshTriggers } from "../../navigator/refresh_triggers.ts";
import { unlessLazyLoad } from "../../space_lua.ts";
import {
  type GitState,
  gitSources,
  loadGitState,
} from "../shared/git_state.ts";
import type { TabProps } from "../tab.ts";
import {
  gitHeadline,
  loadActivity,
  loadOverview,
  loadRuntime,
  type OverviewActivity,
  type OverviewStats,
  overviewDeps,
  type Runtime,
  showAuthors,
} from "./overview.ts";
import { Heatmap } from "./overview_heatmap.tsx";
import {
  followOverviewLink,
  LINKS,
  type OverviewLink,
} from "./overview_links.ts";
import { Card, fmt, Go, Link, Stat } from "./overview_parts.tsx";

const NETWORK_REFRESH_MS = 60_000;

function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb >= 10 ? Math.round(mb) : mb.toFixed(1)} MB`;
}

function ago(ms: number, now: number): string {
  const minutes = Math.max(0, Math.floor((now - ms) / 60000));
  if (minutes < 1) return t("overview.justNow");
  if (minutes < 60) return t("overview.minAgo", { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t("overview.hoursAgo", { count: hours });
  return t("overview.daysAgo", { count: Math.floor(hours / 24) });
}

export function OverviewView({ client, builder, showing }: TabProps) {
  useLocale();
  const [stats, setStats] = useState<OverviewStats>();
  // undefined while loading, null when revisions are off or the call failed
  const [activity, setActivity] = useState<OverviewActivity | null>();
  const [git, setGit] = useState<GitState>();
  const [runtime, setRuntime] = useState<Runtime>();
  const [failed, setFailed] = useState(false);

  const loaders = useMemo(
    () => ({
      stats: latestOnly(
        () => loadOverview(overviewDeps(client), new Date()),
        setStats,
      ),
      activity: latestOnly(
        () => loadActivity(overviewDeps(client), new Date()),
        setActivity,
      ),
      git: latestOnly(() => loadGitState(gitSources), setGit),
      runtime: latestOnly(() => loadRuntime(client), setRuntime),
    }),
    [client],
  );
  // Tabs stay mounted: a hidden one loads nothing and follows no events
  useEffect(() => {
    if (!showing) return;
    const stats = () =>
      void loaders.stats.run().catch((e) => {
        console.error("Workbench overview failed to load", e);
        setFailed(true);
      });
    const network = () => {
      void loaders.activity.run();
      void loaders.git.run();
    };
    const runtime = () =>
      void loaders.runtime.run().catch(() => setRuntime(undefined));
    stats();
    network();
    runtime();
    // Index counts follow index events; the network calls a slower timer
    const offIndex = subscribeRefresh(
      client.clientSystem.eventHook,
      expandRefreshTriggers(["index"]),
      stats,
    );
    const timer = setInterval(network, NETWORK_REFRESH_MS);
    // Scripts and styles load after the first paint; follow them while showing
    const offScripts = client.clientSystem.spaceLuaEnv.onLoad(
      unlessLazyLoad(runtime),
    );
    const offStyles = client.spaceStyles.onLoad(runtime);
    return () => {
      offIndex();
      clearInterval(timer);
      offScripts();
      offStyles();
    };
  }, [client, showing, loaders]);

  const go = useCallback(
    (to: OverviewLink) => void followOverviewLink(client, builder, to),
    [client, builder],
  );

  if (!stats) {
    return (
      <div className="sb-wb-empty">
        {failed ? t("overview.loadFailed") : t("common.loading")}
      </div>
    );
  }
  const now = Date.now();
  const headline = git && gitHeadline(git.snapshot, git.conflicts?.length);
  const conflicts = git?.conflicts?.length;

  return (
    <Go.Provider value={go}>
      <div className="sb-wb-overview">
        {!stats.indexReady && (
          <div className="sb-wb-empty">{t("overview.stillIndexing")}</div>
        )}
        <div className="sb-wbo-grid">
          <Card
            label={t("overview.pages")}
            link={{
              to: LINKS.pages,
              name: t("overview.showPagesInData"),
              whole: true,
            }}
          >
            <Stat
              value={fmt(stats.pages)}
              sub={t("overview.pagesThisMonth", {
                count: fmt(stats.pagesThisMonth),
              })}
            />
          </Card>
          <Card label={t("overview.tasks")}>
            <Stat
              value={fmt(stats.tasksOpen + stats.tasksDone)}
              sub={
                <>
                  <Link
                    to={LINKS.tasksOpen}
                    name={t("overview.showOpenTasksInData")}
                  >
                    {t("overview.tasksOpen", { count: fmt(stats.tasksOpen) })}
                  </Link>
                  {" · "}
                  <Link
                    to={LINKS.tasksDone}
                    name={t("overview.showDoneTasksInData")}
                  >
                    {t("overview.tasksDone", { count: fmt(stats.tasksDone) })}
                  </Link>
                </>
              }
            />
          </Card>
          <Card
            label={t("overview.links")}
            link={{
              to: LINKS.links,
              name: t("overview.showLinksInData"),
              whole: true,
            }}
          >
            <Stat value={fmt(stats.relations)} sub={t("overview.linksSub")} />
          </Card>
          <Card
            label={t("overview.documents")}
            link={{
              to: LINKS.documents,
              name: t("overview.showDocumentsInData"),
              whole: true,
            }}
          >
            <Stat
              value={fmt(stats.documents)}
              sub={t("overview.totalSize", {
                size: formatSize(stats.documentBytes),
              })}
            />
          </Card>
          <Card label={t("overview.topTags")} wide={4}>
            <div className="sb-wbo-pills">
              {stats.tags.map((tag) => (
                <button
                  type="button"
                  key={tag.name}
                  className="sb-wbo-pill"
                  aria-label={t("overview.openTagPage", { tag: tag.name })}
                  onClick={() => go({ kind: "tagPage", tag: tag.name })}
                >
                  #{tag.name} <b>{fmt(tag.count)}</b>
                </button>
              ))}
              <Link to={LINKS.allTags} name={t("overview.showAllTagsInData")}>
                {t("overview.tagsInUse", { count: fmt(stats.tagTotal) })}
              </Link>
            </div>
          </Card>
          {activity && (
            <>
              <Card
                label={t("overview.activity")}
                wide={2}
                link={{
                  to: LINKS.spaceLog,
                  name: t("overview.showActivityInLog"),
                }}
              >
                <Heatmap activity={activity} />
              </Card>
              <Card
                label={t("overview.mostEdited")}
                wide={2}
                link={{
                  to: LINKS.spaceLog,
                  name: t("overview.showMostEditedInLog"),
                }}
              >
                <div className="sb-wbo-rows">
                  {activity.topFiles.length === 0 && (
                    <div className="sb-wbo-sub">{t("overview.noEditsYet")}</div>
                  )}
                  {activity.topFiles.map((f) => (
                    <button
                      type="button"
                      key={f.page}
                      className="sb-wbo-row"
                      aria-label={t("overview.openPage", { page: f.page })}
                      onClick={() => go({ kind: "page", page: f.page })}
                    >
                      <span className="sb-wbo-name">{f.page}</span>
                      <span className="sb-wbo-sub">{fmt(f.count)}</span>
                    </button>
                  ))}
                </div>
              </Card>
              {showAuthors(activity) && (
                <Card
                  label={t("overview.editsByPerson")}
                  wide={2}
                  link={{
                    to: LINKS.spaceLog,
                    name: t("overview.showEditsByPersonInLog"),
                  }}
                >
                  <div className="sb-wbo-rows">
                    {activity.authors.map((a) => (
                      <div key={a.name} className="sb-wbo-row sb-wbo-static">
                        <span className="sb-wbo-name">{a.name}</span>
                        <span className="sb-wbo-sub">{fmt(a.count)}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )}
          {git && headline && (
            <Card
              label={t("overview.gitSync")}
              wide={2}
              link={{ to: LINKS.gitStatus, name: t("overview.showGitStatus") }}
            >
              <div
                className={`sb-wbo-value${headline.tone ? ` sb-wbo-${headline.tone}` : ""}`}
              >
                {headline.to ? (
                  <Link
                    to={headline.to}
                    name={t("overview.showConflictsInMaintenance")}
                    className={headline.tone && `sb-wbo-${headline.tone}`}
                  >
                    {headline.text}
                  </Link>
                ) : (
                  headline.text
                )}
              </div>
              <div className="sb-wbo-sub">
                {git.snapshot.lastSuccess
                  ? t("overview.lastSync", {
                      time: ago(git.snapshot.lastSuccess, now),
                    })
                  : t("overview.notSyncedYet")}
                {!!conflicts && !headline.to && (
                  <>
                    {" · "}
                    <Link
                      to={LINKS.maintenance}
                      name={t("overview.showConflictsInMaintenance")}
                      className="sb-wbo-danger"
                    >
                      {t("overview.conflictsCount", { count: fmt(conflicts) })}
                    </Link>
                  </>
                )}
              </div>
            </Card>
          )}
          {runtime && (
            <Card label={t("overview.runtime")} wide={2}>
              <dl className="sb-wbo-kv">
                <dt>{t("overview.version")}</dt>
                <dd>{runtime.version}</dd>
                <dt>{t("overview.scripts")}</dt>
                <dd>
                  <Link
                    to={LINKS.scripts}
                    name={t("overview.showScriptsInCode")}
                  >
                    {fmt(runtime.scripts)}
                    {runtime.scriptsFailed > 0 && (
                      <span className="sb-wbo-danger">
                        {" "}
                        {t("overview.failedSuffix", {
                          count: fmt(runtime.scriptsFailed),
                        })}
                      </span>
                    )}
                  </Link>
                </dd>
                <dt>{t("overview.styles")}</dt>
                <dd>
                  <Link to={LINKS.styles} name={t("overview.showStylesInCode")}>
                    {fmt(runtime.styles)}
                    {runtime.stylesEmpty > 0 && (
                      <span className="sb-wbo-danger">
                        {" "}
                        {t("overview.emptySuffix", {
                          count: fmt(runtime.stylesEmpty),
                        })}
                      </span>
                    )}
                  </Link>
                </dd>
              </dl>
            </Card>
          )}
        </div>
      </div>
    </Go.Provider>
  );
}
