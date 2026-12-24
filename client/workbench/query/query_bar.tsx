import { Button } from "@silverbulletmd/silverbullet/ui";
import { useState } from "preact/hooks";
import type { Client } from "../../client.ts";
import { t } from "../../i18n/index.ts";
import {
  closeView,
  resolvedDock,
  showView,
} from "../../navigator/navigator.ts";
import { WORKBENCH_VIEW } from "../../navigator/views/workbench.ts";
import type { ConsoleSession } from "../console/console_session.ts";
import { copyText } from "../shared/action.ts";
import { highlightLua } from "../shared/highlight_lua.ts";
import type { QueryBuilder } from "./query_builder.ts";
import { cursorAfter, insertRange } from "./query_target.ts";
import { generateQuery } from "./query_text.ts";

/** Whether the target is a query opened from a page, which the bar replaces */
function replacing(builder: QueryBuilder): boolean {
  const t = builder.target;
  return !!t && t.to > t.from;
}

/**
 * Puts `text` where the `/Query…` slash command was typed or over the query
 * it was opened from, or at the editor's cursor when there's no such place or
 * its page isn't open.
 */
export function insertQuery(
  client: Client,
  builder: QueryBuilder,
  text: string,
): void {
  const view = client.editorView;
  const target = builder.target;
  const replace = replacing(builder);
  const { from, to, elsewhere } = insertRange(
    target,
    client.currentName(),
    view.state.doc.length,
    view.state.selection.main.head,
  );
  const after = cursorAfter(
    view.state.doc.sliceString(to, to + 1),
    from + text.length,
  );
  view.dispatch({
    changes: [
      { from, to, insert: text },
      ...(after.insert ? [{ from: to, insert: after.insert }] : []),
    ],
    selection: { anchor: after.anchor },
  });
  if (elsewhere) {
    client.ui.flashNotification(
      t("query.insertedElsewhere", { page: target?.page ?? "" }),
    );
    builder.setTarget(null);
  } else if (replace) {
    client.ui.flashNotification(t("query.updatedOnPage"));
    // Still the page's query: later changes update it again
    builder.setTarget({ page: target!.page, from, to: from + text.length });
  } else {
    builder.setTarget(null);
  }
}

/** Inserts the query, then closes the workbench and returns to the editor. */
async function insertAndClose(
  client: Client,
  builder: QueryBuilder,
  text: string,
): Promise<void> {
  insertQuery(client, builder, text);
  const dock = await resolvedDock(WORKBENCH_VIEW);
  if (dock) await closeView(WORKBENCH_VIEW, dock);
  client.focus();
}

export function Highlighted({ code }: { code: string }) {
  return (
    <pre className="sb-wbq-code">
      {highlightLua(code).map((seg, i) =>
        seg.cls ? (
          <span key={i} className={seg.cls}>
            {seg.text}
          </span>
        ) : (
          seg.text
        ),
      )}
    </pre>
  );
}

/** The generated query, kept in the background: one line until shown. */
export function QueryBar({
  client,
  session,
  builder,
}: {
  client: Client;
  session: ConsoleSession;
  builder: QueryBuilder;
}) {
  const [open, setOpen] = useState(false);
  const m = builder.model;
  if (!m) return null;
  const text = generateQuery(m, builder.attributes);
  const target = builder.target;

  return (
    <section className="sb-wbq-bar" aria-label={t("query.barAria")}>
      <div className="sb-wbq-bar-line">
        {open ? null : (
          <button
            type="button"
            className="sb-wbq-link"
            onClick={() => setOpen(true)}
          >
            {t("query.showQuery")}
          </button>
        )}
        <span className="sb-wbq-spacer" />
        <span className="sb-wbq-actions">
          <Button
            variant={target ? "primary" : "default"}
            onClick={() => void insertAndClose(client, builder, text)}
          >
            {replacing(builder)
              ? t("query.updatePage")
              : t("query.insertAtCursor")}
          </Button>
          <Button onClick={() => void copyText(client, text)}>
            {t("common.copy")}
          </Button>
          <Button
            onClick={() => {
              void session.run(
                generateQuery(m, builder.attributes, { wrap: false }),
              );
              void showView(WORKBENCH_VIEW, { segment: "Console" });
            }}
          >
            {t("query.runInConsole")}
          </Button>
        </span>
        {open ? (
          <button
            type="button"
            className="sb-wbq-x"
            aria-label={t("query.hideQueryText")}
            title={t("query.hideQueryText")}
            onClick={() => setOpen(false)}
          >
            ✕
          </button>
        ) : null}
      </div>
      {open ? <Highlighted code={text} /> : null}
    </section>
  );
}
