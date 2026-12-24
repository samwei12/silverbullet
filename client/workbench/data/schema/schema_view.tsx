import { parseToRef } from "@silverbulletmd/silverbullet/lib/ref";
import { editor, space } from "@silverbulletmd/silverbullet/syscalls";
import { Button } from "@silverbulletmd/silverbullet/ui";
import { Fragment } from "preact";
import { useEffect, useState } from "preact/hooks";
import type { Client } from "../../../client.ts";
import {
  invalidManagedBlockMessage,
  SCHEMAS_BLOCK,
} from "../../../config_management/config_block.ts";
import {
  CONFIG_PAGE,
  CONFIG_PATH,
} from "../../../config_management/config_page.ts";
import {
  defineStatement,
  type JsonSchema,
} from "../../../config_management/schema_lua.ts";
import { t, useLocale } from "../../../i18n/index.ts";
import type { AttributeInfo } from "../../query/query_attributes.ts";
import type { QueryBuilder } from "../../query/query_builder.ts";
import { objectVar } from "../../query/query_model.ts";
import { loadAttributes, SAMPLE_LIMIT } from "../../query/query_source.ts";
import { copyText, openRef } from "../../shared/action.ts";
import { BlockNote } from "../../shared/block_ui.tsx";
import { readOnlyNote } from "../../shared/write_access.ts";
import type { DataModel } from "../data_model.ts";
import { IconPicker } from "../icon_picker.tsx";
import { sourceForEntry } from "../sources.ts";
import { type TagListEntry, tagIcon } from "../tag_list.ts";
import { AddAttributeRow, AttributeRowView } from "./attribute_row.tsx";
import { defaultTemplateName, pageTemplateText } from "./page_template.ts";
import type { SchemaDrafts } from "./schema_drafts.ts";
import { objectsFilter, type SchemaLink } from "./schema_links.ts";
import type { TagSource } from "./tag_sources.ts";
import {
  buildRows,
  type DraftRow,
  schemaFor,
  withDraft,
} from "./schema_rows.ts";

type Loaded = {
  tag: string;
  attributes: AttributeInfo[];
  samples: Record<string, unknown>[];
  root: string | null;
};

export function SchemaView({
  client,
  data,
  schemas,
  builder,
  entry,
  showObjects,
}: {
  client: Client;
  data: DataModel;
  schemas: SchemaDrafts;
  builder: QueryBuilder;
  entry: TagListEntry | undefined;
  showObjects: () => Promise<void>;
}) {
  useLocale();
  const tag = data.selected;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [keep, setKeep] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!entry) return;
    let current = true;
    void (async () => {
      const { attributes, samples, root } = await loadAttributes(
        client,
        sourceForEntry(entry),
      );
      if (current) setLoaded({ tag: entry.name, attributes, samples, root });
    })();
    return () => {
      current = false;
    };
    // Reload on every config reload too, which `schemas` notifies about
  }, [entry?.name, entry?.count, schemas.ready && schemas.blockError]);

  const writable = schemas.writable && !schemas.blockError;
  const effective: JsonSchema | null = client.config.get(
    ["tags", tag, "schema"],
    null,
  );
  const rows: DraftRow[] =
    loaded && loaded.tag === tag
      ? withDraft(
          buildRows({
            effective,
            rootSchema: loaded.root
              ? client.config.get(["tags", loaded.root, "schema"], null)
              : null,
            localPaths: schemas.localPaths(tag),
            inferred: loaded.attributes,
            samples: loaded.samples,
          }),
          schemas.draft(tag),
        )
      : [];
  const invalid = rows.reduce((n, r) => n + r.invalid, 0);
  useEffect(() => {
    if (loaded?.tag === tag && entry?.invalid !== invalid) {
      data.setInvalid(tag, invalid);
    }
  }, [loaded, invalid]);

  const ownership = schemas.ownership(tag);
  // The block's config.set replaces the whole property, hiding later library changes
  const libraryOverrides =
    ownership === "external"
      ? schemas.libraryOverrides(tag)
      : new Map<string, TagSource>();
  const overrides = rows.flatMap((row) => {
    const name = row.renamedFrom ?? row.name;
    const source = libraryOverrides.get(name);
    return source && !row.reset ? [{ name, source }] : [];
  });
  const creating = ownership === "none" && !entry?.builtIn;
  const draft = schemas.draft(tag);
  const conflict = schemas.conflict(tag);
  const definitions = schemas.definitions(tag);
  const sampled = loaded?.samples.length ?? 0;
  const result = schemas.result(tag);
  const fieldErrors = result && !result.ok ? (result.fieldErrors ?? {}) : {};
  // A draft left after its save: invalid, or not written
  const stuck =
    !!draft && schemas.writable && !schemas.saving && result?.ok === false;

  async function link(l: SchemaLink) {
    await showObjects();
    const m = builder.model;
    if (!m) return;
    const filter = objectsFilter(l, objectVar(m));
    builder.update((model) => ({
      ...model,
      filters: [...model.filters, filter],
    }));
  }

  function create() {
    schemas.declare(
      tag,
      schemaFor(
        rows,
        (row) => row.origin === "inferred" && keep[row.name] !== false,
      ),
    );
  }

  async function createTemplate() {
    let suggested = defaultTemplateName(tag);
    while (true) {
      const name = (await editor.prompt(t("schema.promptTemplateName"), suggested))
        ?.trim()
        .replace(/\.md$/, "");
      if (!name) return;
      if (await space.pageExists(name)) {
        await editor.flashNotification(
          t("schema.templateExists", { name }),
          "error",
        );
        suggested = name;
        continue;
      }
      const note = readOnlyNote(
        client.writeAccess(`${name}.md`),
        t("common.readOnlySpace"),
      );
      if (note) {
        await editor.flashNotification(
          t("schema.templateCreateFailed", { name, note }),
          "error",
        );
        suggested = name;
        continue;
      }
      await space.writePage(name, pageTemplateText(tag, schemaFor(rows)));
      await openRef(client, { path: `${name}.md` });
      return;
    }
  }

  // A draft's null is "no icon", shown as the plain tag glyph the list falls back to
  const iconNow =
    (draft?.icon === null ? "tag" : draft?.icon) ??
    tagIcon(client.config.get(["tags"], {}), tag);

  return (
    <div className="sb-wbd-schema">
      <div className="sb-wb-toolbar">
        <IconPicker
          icon={iconNow}
          disabled={!writable}
          onPick={(name) => schemas.setIcon(tag, name)}
        />
        <span className="sb-wbd-meta">
          {ownership === "owned" ? (
            t("schema.definedInWorkbench")
          ) : ownership === "external" ? (
            <>
              {t("schema.definedInPrefix")}{" "}
              {definitions.length
                ? definitions.map((d, i) => (
                    <Fragment key={d.ref}>
                      {i > 0 ? ", " : ""}
                      <a
                        href="#"
                        title={t("schema.openDefinition")}
                        onClick={(e) => {
                          e.preventDefault();
                          const ref = parseToRef(d.ref);
                          if (ref) void openRef(client, ref);
                        }}
                      >
                        {d.page}
                      </a>
                    </Fragment>
                  ))
                : t("schema.aScript")}
              {t("schema.changesKeptSeparately")}{" "}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  void openRef(client, { path: CONFIG_PATH });
                }}
              >
                {CONFIG_PAGE}
              </a>
            </>
          ) : (
            t("schema.noSchemaYet")
          )}
        </span>
        <span className="sb-wbq-spacer" />
        {(!creating || draft) && writable ? (
          <button
            type="button"
            className="sb-wbq-link"
            onClick={() => void createTemplate()}
          >
            {t("schema.createPageTemplate")}
          </button>
        ) : null}
        {!creating || draft ? (
          <button
            type="button"
            className="sb-wbq-link"
            onClick={() =>
              void copyText(client, defineStatement(tag, schemaFor(rows)))
            }
          >
            {t("schema.copyAsTagDefine")}
          </button>
        ) : null}
        {creating && !draft && writable && loaded?.tag === tag ? (
          <Button variant="primary" disabled={schemas.saving} onClick={create}>
            {t("schema.createSchema")}
          </Button>
        ) : null}
      </div>
      {!schemas.writable && schemas.ready ? (
        <BlockNote>
          {readOnlyNote(
            schemas.access ?? { writable: false },
            t("schema.readOnlyNote"),
          )}
        </BlockNote>
      ) : null}
      {schemas.loadError ? (
        <div className="sb-wb-cfg-error">{schemas.loadError}</div>
      ) : null}
      {schemas.blockError ? (
        <div className="sb-wb-cfg-error">
          {invalidManagedBlockMessage(schemas.blockError, SCHEMAS_BLOCK)}{" "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              void openRef(client, { path: CONFIG_PATH });
            }}
          >
            {t("schema.openPage", { page: CONFIG_PAGE })}
          </a>
        </div>
      ) : null}
      {conflict.length ? (
        <BlockNote>
          {t("schema.conflictNote", {
            tag,
            pages: conflict.map((c) => c.page).join(", "),
          })}
        </BlockNote>
      ) : null}
      {result && !result.ok ? (
        <div className="sb-wb-cfg-error">
          {result.savedButNotApplied ? t("schema.savedNotApplied") : ""}
          {result.error}
        </div>
      ) : null}
      {stuck ? (
        <div className="sb-wb-cfg-unsaved">
          <span>
            {t("schema.unsavedChanges", { tag })}
            {schemas.blockError ? t("schema.unsavedBlockSuffix") : "."}
          </span>
          {result &&
          !result.ok &&
          !result.fieldErrors &&
          !schemas.blockError ? (
            <Button onClick={() => void schemas.saveSoon(tag)}>
              {t("common.retry")}
            </Button>
          ) : null}
          <Button onClick={() => schemas.discard(tag)}>
            {t("common.discard")}
          </Button>
        </div>
      ) : null}
      {result?.ok && result.shadowed.length ? (
        <BlockNote>
          {t("schema.shadowedNote", { names: result.shadowed.join(", ") })}
        </BlockNote>
      ) : null}
      {overrides.map(({ name, source }) => (
        <BlockNote key={name}>
          <code>{name}</code> {t("schema.overridesFrom")}{" "}
          <a
            href="#"
            title={t("schema.openDefinition")}
            onClick={(e) => {
              e.preventDefault();
              const ref = parseToRef(source.ref);
              if (ref) void openRef(client, ref);
            }}
          >
            {source.page}
          </a>
          {t("schema.overridesSuffix")}{" "}
          {writable ? (
            <button
              type="button"
              className="sb-wbq-link"
              onClick={() => schemas.reset(tag, name)}
            >
              {t("schema.resetToLibrary")}
            </button>
          ) : null}
        </BlockNote>
      ))}
      {creating && !draft ? (
        <BlockNote>{t("schema.createHint")}</BlockNote>
      ) : null}
      <div className="sb-workbench-body">
        {!loaded || loaded.tag !== tag ? (
          <BlockNote>{t("common.loading")}</BlockNote>
        ) : (
          <table className="sb-wbd-attrs">
            <thead>
              <tr>
                {creating && !draft ? (
                  <th aria-label={t("schema.col.declare")} />
                ) : null}
                <th>{t("schema.col.attribute")}</th>
                <th>{t("schema.col.type")}</th>
                <th>{t("schema.col.description")}</th>
                <th>{t("schema.col.required")}</th>
                <th>{t("schema.col.present")}</th>
                <th>{t("schema.col.origin")}</th>
                <th aria-label={t("common.actions")} />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <AttributeRowView
                  key={row.renamedFrom ?? row.name}
                  row={row}
                  creating={creating && !draft}
                  kept={keep[row.name] !== false}
                  onKeep={(k) => setKeep({ ...keep, [row.name]: k })}
                  writable={writable}
                  error={fieldErrors[row.name]}
                  schemas={schemas}
                  tag={tag}
                  link={(l) => void link(l)}
                />
              ))}
              {writable && !(creating && !draft) ? (
                <AddAttributeRow
                  onAdd={(name) =>
                    schemas.setRule(tag, name, { type: "string" })
                  }
                />
              ) : null}
            </tbody>
          </table>
        )}
      </div>
      <div className="sb-wb-footer">
        <span>
          {t("schema.attributesCount", {
            count: rows.length.toLocaleString(),
          })}
        </span>
        {schemas.saving ? <span>{t("common.saving")}</span> : null}
        <span>
          {sampled >= SAMPLE_LIMIT
            ? t("schema.sampledFromLimit", { count: SAMPLE_LIMIT })
            : t("schema.sampledFromCount", { count: sampled.toLocaleString() })}
        </span>
        <span className="sb-wb-cfg-saved-to">
          {t("common.savedTo")}{" "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              void openRef(client, { path: CONFIG_PATH });
            }}
          >
            {CONFIG_PAGE}
          </a>
        </span>
      </div>
    </div>
  );
}
