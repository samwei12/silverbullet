import { Icon } from "@silverbulletmd/silverbullet/ui";
import { parseToRef } from "@silverbulletmd/silverbullet/lib/ref";
import { Button, Progress } from "@silverbulletmd/silverbullet/ui";
import type { ComponentChildren } from "preact";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { SegmentedControl } from "../../../plug-api/ui/segmented_control.tsx";
import type { Client } from "../../client.ts";
import { t, useLocale } from "../../i18n/index.ts";
import { showView } from "../../navigator/navigator.ts";
import { type Action, copyText, openRef } from "../shared/action.ts";
import { ActionMenu } from "../shared/action_menu.tsx";
import { BlockNote } from "../shared/block_ui.tsx";
import type { TabProps } from "../tab.ts";
import type { DeepCheckState } from "./deep_check.ts";
import {
  filterProblems,
  type MaintenanceGroup,
  type MaintenanceProblem,
  INSTANT_GROUPS,
  lintProblems,
  type Severity,
  severityCounts,
} from "./maintenance.ts";

const SEVERITIES: { value: Severity | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "error", label: "Errors" },
  { value: "warning", label: "Warnings" },
  { value: "info", label: "Info" },
];

const ROW_LIMIT = 20;
const fmt = (n: number) => n.toLocaleString();

type RowDeps = { open: () => Promise<void>; copy: () => Promise<void> };

const SPACE_ACTIONS: Action<Client>[] = [
  {
    label: "Reindex space",
    icon: "reload",
    run: async (client) => {
      await client.clientSystem.localSyscall("index.reindexSpace", []);
    },
  },
];

/** `get`'s value, re-read on each change `source` reports. */
function useWatched<T>(
  source: { onChange: (fn: () => void) => () => void },
  get: () => T,
): T {
  const [value, setValue] = useState(get);
  useEffect(() => {
    setValue(get());
    return source.onChange(() => setValue(get()));
  }, [source]);
  return value;
}

export function MaintenanceView({
  client,
  focusTarget,
  maintenance,
}: TabProps) {
  useLocale();
  const { deepCheck } = maintenance;
  const instant = useWatched(maintenance, () => maintenance.instant);
  const deep = useWatched(deepCheck, () => deepCheck.state);
  const [phrase, setPhrase] = useState("");
  const [severity, setSeverity] = useState(0);
  const [collapsed, setCollapsed] = useState<Set<MaintenanceGroup>>(new Set());
  const [expanded, setExpanded] = useState<Set<MaintenanceGroup>>(new Set());
  const filterInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = filterInput.current;
    return el ? focusTarget(el) : undefined;
  }, [focusTarget]);

  const deepProblems = useMemo(
    () => (deep.kind === "idle" ? [] : lintProblems(deep.found)),
    [deep],
  );
  const all = useMemo(
    () => [...(instant ?? []), ...deepProblems],
    [instant, deepProblems],
  );
  const counts = useMemo(
    () => severityCounts(filterProblems(all, "all", phrase)),
    [all, phrase],
  );
  const visible = useMemo(
    () => filterProblems(all, SEVERITIES[severity].value, phrase),
    [all, severity, phrase],
  );
  const filtering = severity !== 0 || phrase.trim() !== "";

  const toggle =
    (set: Set<MaintenanceGroup>, update: (s: Set<MaintenanceGroup>) => void) =>
    (g: MaintenanceGroup) => {
      const next = new Set(set);
      if (!next.delete(g)) next.add(g);
      update(next);
    };
  const toggleCollapsed = toggle(collapsed, setCollapsed);
  const toggleExpanded = toggle(expanded, setExpanded);
  const inGroup = (ps: MaintenanceProblem[], g: MaintenanceGroup) =>
    ps.filter((p) => p.group === g);

  const section = (
    g: MaintenanceGroup,
    rows: MaintenanceProblem[],
    status?: ComponentChildren,
  ) => {
    const open = !collapsed.has(g);
    return (
      <section
        key={g}
        className="sb-wbm-group"
        aria-label={t(`maintenance.group.${g}`)}
      >
        <GroupHeader
          group={g}
          count={rows.length}
          open={open}
          onToggle={() => toggleCollapsed(g)}
        />
        {open && status}
        {open && (
          <ProblemRows
            client={client}
            problems={rows}
            all={expanded.has(g)}
            onMore={() => toggleExpanded(g)}
          />
        )}
      </section>
    );
  };

  return (
    <div className="sb-workbench sb-wb-maintenance">
      <div className="sb-wb-toolbar">
        <input
          ref={filterInput}
          type="search"
          className="sb-wb-filter"
          placeholder={t("maintenance.filterProblems")}
          aria-label={t("maintenance.filterProblems")}
          autocapitalize="off"
          autocorrect="off"
          spellcheck={false}
          value={phrase}
          onInput={(e) => setPhrase(e.currentTarget.value)}
        />
        <SegmentedControl
          items={SEVERITIES.map((s) => ({
            label: `${t(`maintenance.severity.${s.value}`)} ${counts[s.value]}`,
          }))}
          activeIndex={severity}
          onPick={setSeverity}
          takeFocus
          ariaLabel={t("maintenance.showProblems")}
        />
        <ActionMenu
          actions={SPACE_ACTIONS.map((a) => ({
            ...a,
            label: t("maintenance.reindexSpace"),
          }))}
          deps={client}
        />
      </div>
      <div className="sb-workbench-body">
        {!instant && <BlockNote>{t("maintenance.checkingSpace")}</BlockNote>}
        {instant &&
          INSTANT_GROUPS.map((g) => {
            const rows = inGroup(visible, g);
            if (inGroup(all, g).length === 0) {
              return <CleanGroup key={g} group={g} />;
            }
            if (rows.length === 0 && filtering) return null;
            return section(g, rows);
          })}
        {section(
          "deep",
          inGroup(visible, "deep"),
          <DeepStatus
            state={deep}
            onRun={() => void deepCheck.run()}
            onCancel={() => deepCheck.cancel()}
          />,
        )}
      </div>
      <div className="sb-wb-footer">
        <span>
          {t(
            all.length === 1
              ? "maintenance.problemOne"
              : "maintenance.problemMany",
            { count: fmt(all.length) },
          )}
        </span>
        {filtering && (
          <span>
            {t("maintenance.shownCount", { count: fmt(visible.length) })}
          </span>
        )}
      </div>
    </div>
  );
}

function GroupHeader(props: {
  group: MaintenanceGroup;
  count: number;
  open: boolean;
  onToggle: () => void;
}) {
  const name = t(`maintenance.group.${props.group}`);
  const chevron = props.open ? "chevron-down" : "chevron-right";
  return (
    <button
      type="button"
      className="sb-wbm-head"
      aria-expanded={props.open}
      onClick={props.onToggle}
    >
      <Icon name={chevron} size={14} class="sb-wbm-chevron" />
      <span className="sb-wbm-name">{name}</span>
      <span className="sb-wbm-count">{fmt(props.count)}</span>
    </button>
  );
}

function CleanGroup({ group }: { group: MaintenanceGroup }) {
  const name = t(`maintenance.group.${group}`);
  return (
    <div className="sb-wbm-clean">
      <Icon name="check" size={14} class="sb-wbm-check" />
      <span>{name}</span>
    </div>
  );
}

function DeepStatus(props: {
  state: DeepCheckState;
  onRun: () => void;
  onCancel: () => void;
}) {
  const { state } = props;
  if (state.kind === "idle") {
    return (
      <DeepLine>
        <span className="sb-wbm-explain">{t("maintenance.deepExplain")}</span>
        <Button variant="primary" onClick={props.onRun}>
          {t("maintenance.runDeepLint")}
        </Button>
      </DeepLine>
    );
  }
  if (state.kind === "running") {
    return (
      <DeepLine>
        <div className="sb-wbm-progress">
          <span>
            {t("maintenance.deepProgressPages", {
              done: fmt(state.done),
              total: fmt(state.total),
            })}
          </span>
          <Progress value={state.total ? state.done / state.total : 0} />
          <span className="sb-wbm-page">{state.page}</span>
          <span className="sb-wbm-hint">
            {t(
              state.found.length === 1
                ? "maintenance.deepFindingOne"
                : "maintenance.deepFindingMany",
              { count: fmt(state.found.length) },
            )}
          </span>
        </div>
        <Button onClick={props.onCancel}>{t("common.cancel")}</Button>
      </DeepLine>
    );
  }
  const seconds = state.ms / 1000;
  const time = new Date(state.at).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const pages = t(
    state.pages === 1 ? "maintenance.deepPageOne" : "maintenance.deepPageMany",
    { count: fmt(state.pages) },
  );
  return (
    <>
      <DeepLine>
        <span className="sb-wbm-hint">
          {t("maintenance.deepRanSummary", {
            time,
            pages,
            seconds: seconds < 10 ? seconds.toFixed(1) : Math.round(seconds),
          })}
          {state.canceled ? ` ${t("maintenance.deepCanceled")}` : ""}
        </span>
        <Button onClick={props.onRun}>{t("maintenance.runAgain")}</Button>
      </DeepLine>
      {state.error !== undefined ? (
        <div className="sb-wbm-failed" role="alert">
          {t("maintenance.deepFailed", { error: state.error })}
        </div>
      ) : state.found.length === 0 ? (
        <div className="sb-wbm-clean">
          <Icon name="check" size={14} class="sb-wbm-check" />
          <span>{t("maintenance.noProblemsFound")}</span>
        </div>
      ) : null}
    </>
  );
}

function DeepLine({ children }: { children: ComponentChildren }) {
  return <div className="sb-wbm-deep">{children}</div>;
}

function ProblemRows(props: {
  client: Client;
  problems: MaintenanceProblem[];
  all: boolean;
  onMore: () => void;
}) {
  const { problems } = props;
  const shown = props.all ? problems : problems.slice(0, ROW_LIMIT);
  return (
    <>
      {shown.map((p, i) => (
        <ProblemRow
          key={`${p.label}|${p.message}|${i}`}
          client={props.client}
          problem={p}
        />
      ))}
      {problems.length > shown.length && (
        <button type="button" className="sb-wbm-more" onClick={props.onMore}>
          {t("common.plusMoreCount", { count: fmt(problems.length - shown.length) })}
        </button>
      )}
    </>
  );
}

const SEVERITY_ICONS = {
  error: "circle-alert",
  warning: "triangle-alert",
  info: "info",
};

function ProblemRow({
  client,
  problem,
}: {
  client: Client;
  problem: MaintenanceProblem;
}) {
  const { target } = problem;
  const refText = target && "ref" in target ? target.ref : undefined;
  const ref = refText ? parseToRef(refText) : null;
  const view = target && "view" in target ? target.view : undefined;
  const canOpen = !!ref || !!view;
  const open = async () => {
    if (ref) await openRef(client, ref);
    else if (view) await showView(view);
  };
  const deps: RowDeps = {
    open,
    copy: () => copyText(client, problem.message),
  };
  const line =
    ref?.details?.type === "linecolumn" ? `:${ref.details.line}` : "";
  const severityIcon = SEVERITY_ICONS[problem.severity];
  const hint = refText ? ` (${refText})` : "";
  const openAction: Action<RowDeps> = {
    label: t("common.open"),
    icon: "open",
    run: (d) => d.open(),
  };
  const copyAction: Action<RowDeps> = {
    label: t("maintenance.copyMessage"),
    icon: "copy",
    run: (d) => d.copy(),
  };
  return (
    <div
      className={`sb-wbm-row sb-wbm-${problem.severity}${canOpen ? " sb-wbm-openable" : ""}`}
      title={refText}
      onClick={canOpen ? () => void open() : undefined}
    >
      <div
        className="sb-wbm-main"
        role={canOpen ? "button" : undefined}
        tabIndex={canOpen ? 0 : undefined}
        aria-label={
          canOpen
            ? t("maintenance.openProblemAria", {
                severity: t(`maintenance.severity.${problem.severity}`),
                label: problem.label,
                line,
                message: problem.message,
                hint,
              })
            : undefined
        }
        onKeyDown={
          canOpen
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  void open();
                }
              }
            : undefined
        }
      >
        <Icon name={severityIcon} size={14} class="sb-wbm-icon" />
        <span className="sb-wbm-label">
          {problem.label}
          {line}
        </span>
        <span className="sb-wbm-message">{problem.message}</span>
        <span className="sb-wbm-source">{problem.source}</span>
      </div>
      <ActionMenu
        actions={canOpen ? [openAction, copyAction] : [copyAction]}
        deps={deps}
      />
    </div>
  );
}
