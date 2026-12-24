import { Button } from "@silverbulletmd/silverbullet/ui";
import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import type { Client } from "../../client.ts";
import { t } from "../../i18n/index.ts";
import { LuaLineInput } from "../shared/lua_line_input.tsx";
import type { QueryBuilder } from "./query_builder.ts";
import {
  addGroupKey,
  isGrouped,
  newAttributeFilter,
  removeGroupKey,
} from "./query_edits.ts";
import { EditorClose, FilterEditor } from "./query_filter_editor.tsx";
import {
  objectVar,
  type QueryModel,
  type Sort,
  type SortBy,
} from "./query_model.ts";
import { type Filter, operatorOf } from "./query_ops.ts";

export type RowProps = {
  client: Client;
  builder: QueryBuilder;
  model: QueryModel;
};

export function Clause({
  label,
  children,
}: {
  label: string;
  children: ComponentChildren;
}) {
  return (
    <>
      <span className="sb-wbq-label">{label}</span>
      <div className="sb-wbq-row" role="group" aria-label={label}>
        {children}
      </div>
    </>
  );
}

function Pill({
  children,
  onClick,
  onRemove,
  removeLabel,
  editing,
  title,
}: {
  children: ComponentChildren;
  onClick?: () => void;
  onRemove: () => void;
  removeLabel: string;
  editing?: boolean;
  title?: string;
}) {
  return (
    <span className={`sb-wbq-pill${editing ? " sb-wbq-pill-editing" : ""}`}>
      {onClick ? (
        <button
          type="button"
          className="sb-wbq-pill-body"
          title={title}
          onClick={onClick}
        >
          {children}
        </button>
      ) : (
        <span className="sb-wbq-pill-body">{children}</span>
      )}
      <button
        type="button"
        className="sb-wbq-x"
        aria-label={removeLabel}
        onClick={onRemove}
      >
        ✕
      </button>
    </span>
  );
}

export function AddButton({
  children,
  onClick,
}: {
  children: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="sb-wbq-add" onClick={onClick}>
      {children}
    </button>
  );
}

// ---- Where

export function WhereRow({ client, builder, model }: RowProps) {
  const [editing, setEditing] = useState<{
    index: number;
    draft: Filter;
  } | null>(null);
  const apply = () => {
    if (!editing) return;
    const { index, draft } = editing;
    builder.update((m) => ({
      ...m,
      filters:
        index < 0
          ? [...m.filters, draft]
          : m.filters.map((f, i) => (i === index ? draft : f)),
    }));
    setEditing(null);
  };

  return (
    <Clause label={t("query.where")}>
      {model.filters.map((f, i) => (
        <Pill
          key={i}
          editing={editing?.index === i}
          onClick={() => setEditing({ index: i, draft: f })}
          removeLabel={t("query.removeFilter")}
          onRemove={() => {
            builder.update((m) => ({
              ...m,
              filters: m.filters.filter((_, j) => j !== i),
            }));
            setEditing(null);
          }}
        >
          {f.kind === "expr" ? (
            <>
              <span className="sb-wbq-op">{t("query.expression")}</span>
              <span className="sb-wbq-expr">{f.expr}</span>
            </>
          ) : (
            <>
              <span className="sb-wbq-attribute">{f.attribute}</span>
              <span className="sb-wbq-op">
                {operatorOf(builder.typeOf(f.attribute), f.op).label}
              </span>
              {f.values.map((v, j) => (
                <span key={j} className="sb-wbq-value">
                  {v}
                </span>
              ))}
            </>
          )}
        </Pill>
      ))}
      {editing ? (
        <FilterEditor
          key={editing.index}
          client={client}
          builder={builder}
          draft={editing.draft}
          isNew={editing.index < 0}
          onChange={(draft) => setEditing({ ...editing, draft })}
          onApply={apply}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <>
          <AddButton
            onClick={() =>
              setEditing({
                index: -1,
                draft: newAttributeFilter(
                  model,
                  builder.attributes,
                  builder.firstAttribute(),
                ),
              })
            }
          >
            {t("query.addFilter")}
          </AddButton>
          <AddButton
            onClick={() =>
              setEditing({ index: -1, draft: { kind: "expr", expr: "" } })
            }
          >
            {t("query.addExpression")}
          </AddButton>
        </>
      )}
    </Clause>
  );
}

// ---- Group By

export function GroupByRow({ builder, model }: RowProps) {
  const [adding, setAdding] = useState(false);
  return (
    <Clause label={t("query.groupBy")}>
      {model.group.map((g) => (
        <Pill
          key={g}
          removeLabel={t("query.removeGroupKey", { key: g })}
          onRemove={() => builder.update((m) => removeGroupKey(m, g))}
        >
          <span className="sb-wbq-attribute">{g}</span>
        </Pill>
      ))}
      {adding ? (
        <div className="sb-wbq-editor">
          <select
            className="sb-select"
            aria-label={t("query.attribute")}
            value=""
            onChange={(e) => {
              const attribute = e.currentTarget.value;
              if (attribute)
                builder.update((m) =>
                  addGroupKey(m, attribute, builder.attributes),
                );
              setAdding(false);
            }}
          >
            <option value="">{t("query.chooseAttribute")}</option>
            {builder.offeredAttributes().map((f) => (
              <option key={f.name} value={f.name}>
                {f.name}
              </option>
            ))}
          </select>
          <EditorClose
            label={t("query.discardGroupKey")}
            onClick={() => setAdding(false)}
          />
        </div>
      ) : (
        <>
          <AddButton onClick={() => setAdding(true)}>
            {t("query.addGroupBy")}
          </AddButton>
          {isGrouped(model) ? null : (
            <span className="sb-wbq-note">{t("query.groupByHint")}</span>
          )}
        </>
      )}
    </Clause>
  );
}

// ---- Order By

function directionLabel(builder: QueryBuilder, s: Sort): string {
  const side = s.desc ? "desc" : "asc";
  if (s.by.kind !== "attribute") {
    return t(`query.dir.generic.${side}`);
  }
  const type = builder.typeOf(s.by.attribute);
  if (
    type === "date" ||
    type === "datetime" ||
    type === "number" ||
    type === "boolean"
  ) {
    return t(`query.dir.${type}.${side}`);
  }
  return t(`query.dir.text.${side}`);
}

/** A sort target as a select's value; an expression's text isn't part of it */
function choiceOf(by: SortBy): string {
  return by.kind === "expr" ? "expr" : JSON.stringify(by);
}

function byChoice(value: string): SortBy {
  return value === "expr" ? { kind: "expr", lua: "" } : JSON.parse(value);
}

/** What a sort can order by: attributes and expressions, or while grouped the group keys and columns */
function sortChoices(
  builder: QueryBuilder,
  m: QueryModel,
): { by: SortBy; label: string }[] {
  if (!isGrouped(m)) {
    return [
      ...builder.offeredAttributes().map((f) => ({
        by: { kind: "attribute", attribute: f.name } as const,
        label: f.name,
      })),
      { by: { kind: "expr", lua: "" }, label: t("query.expressionEllipsis") },
    ];
  }
  return [
    ...m.group.map((g) => ({
      by: { kind: "groupKey", attribute: g } as const,
      label: t("query.groupKeySuffix", { key: g }),
    })),
    ...m.groupColumns.flatMap((c) =>
      c.kind === "agg"
        ? [
            {
              by: { kind: "column", id: c.id } as const,
              label: c.header || c.agg,
            },
          ]
        : [],
    ),
  ];
}

/** What a sort pill names: an attribute, an expression, a group key or a column */
function sortName(m: QueryModel, { by }: Sort): string {
  switch (by.kind) {
    case "attribute":
      return by.attribute;
    case "expr":
      return by.lua;
    case "groupKey":
      return t("query.groupKeySuffix", { key: by.attribute });
    case "column": {
      const c = m.groupColumns.find((x) => x.id === by.id);
      if (!c) return t("query.removedColumn");
      return c.header || (c.kind === "agg" ? c.agg : c.attribute);
    }
  }
}

export function OrderByRow({ client, builder, model }: RowProps) {
  const [draft, setDraft] = useState<Sort | null>(null);
  const choices = sortChoices(builder, model);
  const update = (sorts: Sort[]) => builder.update((m) => ({ ...m, sorts }));
  const add = () => {
    if (!draft || (draft.by.kind === "expr" && !draft.by.lua.trim())) return;
    update([...model.sorts, draft]);
    setDraft(null);
  };

  return (
    <Clause label={t("query.orderBy")}>
      {model.sorts.map((s, i) => (
        <Pill
          key={i}
          title={t("query.flipDirection")}
          onClick={() =>
            update(
              model.sorts.map((x, j) =>
                j === i ? { ...x, desc: !x.desc } : x,
              ),
            )
          }
          removeLabel={t("query.removeSort")}
          onRemove={() => update(model.sorts.filter((_, j) => j !== i))}
        >
          <span
            className={
              s.by.kind === "expr" ? "sb-wbq-expr" : "sb-wbq-attribute"
            }
          >
            {sortName(model, s)}
          </span>
          <span className="sb-wbq-op">{directionLabel(builder, s)}</span>
          {s.nulls ? (
            <span className="sb-wbq-op">
              {t("query.nullsPill", { nulls: s.nulls })}
            </span>
          ) : null}
        </Pill>
      ))}
      {draft ? (
        <div className="sb-wbq-editor">
          <select
            className="sb-select"
            aria-label={t("query.attribute")}
            value={choiceOf(draft.by)}
            onChange={(e) =>
              setDraft({ ...draft, by: byChoice(e.currentTarget.value) })
            }
          >
            {choices.map((c) => (
              <option key={choiceOf(c.by)} value={choiceOf(c.by)}>
                {c.label}
              </option>
            ))}
          </select>
          {draft.by.kind === "expr" ? (
            <LuaLineInput
              client={client}
              label={t("query.sortExpression")}
              initial={draft.by.lua}
              placeholder={`#${objectVar(model)}.tags`}
              autoFocus
              onChange={(lua) =>
                setDraft({ ...draft, by: { kind: "expr", lua } })
              }
              onEnter={add}
            />
          ) : null}
          <select
            className="sb-select"
            aria-label={t("query.direction")}
            value={draft.desc ? "desc" : "asc"}
            onChange={(e) =>
              setDraft({ ...draft, desc: e.currentTarget.value === "desc" })
            }
          >
            <option value="asc">
              {directionLabel(builder, { ...draft, desc: false })}
            </option>
            <option value="desc">
              {directionLabel(builder, { ...draft, desc: true })}
            </option>
          </select>
          <select
            className="sb-select"
            aria-label={t("query.nulls")}
            value={draft.nulls ?? ""}
            onChange={(e) => {
              const v = e.currentTarget.value;
              setDraft({
                ...draft,
                nulls: v === "first" || v === "last" ? v : undefined,
              });
            }}
          >
            <option value="">{t("query.nullsDefault")}</option>
            <option value="first">{t("query.nullsFirst")}</option>
            <option value="last">{t("query.nullsLast")}</option>
          </select>
          <EditorClose
            label={t("query.discardSort")}
            onClick={() => setDraft(null)}
          />
          <span className="sb-wbq-spacer" />
          <Button variant="primary" onClick={add}>
            {t("query.add")}
          </Button>
        </div>
      ) : (
        <AddButton
          onClick={() =>
            choices.length && setDraft({ by: choices[0].by, desc: false })
          }
        >
          {t("query.addOrderBy")}
        </AddButton>
      )}
    </Clause>
  );
}

// ---- Limit

export function LimitRow({ builder, model }: RowProps) {
  return (
    <Clause label={t("query.limit")}>
      <input
        className="sb-wbq-input sb-wbq-number"
        aria-label={t("query.limit")}
        type="number"
        min={1}
        placeholder={t("query.all")}
        value={model.limit ?? ""}
        onInput={(e) => {
          const n = Number.parseInt(e.currentTarget.value, 10);
          builder.update((m) => ({
            ...m,
            limit: Number.isFinite(n) && n > 0 ? n : null,
          }));
        }}
      />
      <span className="sb-wbq-note">
        {t(isGrouped(model) ? "query.groups" : "query.results")}
      </span>
    </Clause>
  );
}
