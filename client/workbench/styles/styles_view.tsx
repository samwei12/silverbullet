import { useMemo } from "preact/hooks";
import { t, useLocale } from "../../i18n/index.ts";
import { openBlockSource } from "../shared/action.ts";
import {
  BlockNote,
  BlockRow,
  BlockTable,
  BlockToolbar,
  useBlockFilter,
  useLoad,
} from "../shared/block_ui.tsx";
import { refMatches } from "../shared/blocks.ts";
import type { TabProps } from "../tab.ts";
import { styleStatus } from "./styles.ts";

export function StylesView({ client, focusTarget }: TabProps) {
  useLocale();
  const { spaceStyles } = client;
  const load = useLoad(spaceStyles);
  const styles = load?.styles ?? [];
  const blocks = useBlockFilter(styles, focusTarget);
  const visible = useMemo(
    () => blocks.fromOrigin.filter((s) => refMatches(s, blocks.phrase)),
    [blocks.fromOrigin, blocks.phrase],
  );
  const applied = useMemo(() => styles.filter((s) => s.active), [styles]);
  const totalRules = useMemo(
    () => applied.reduce((n, s) => n + s.rules, 0),
    [applied],
  );

  return (
    <div className="sb-workbench">
      <BlockToolbar
        filterLabel={t("code.filterStyles")}
        showFromLabel={t("code.showStylesFrom")}
        filter={blocks}
        onReload={() => void client.reloadCustomStyles()}
      />
      <div className="sb-workbench-body">
        {client.bootConfig.disableSpaceStyle ? (
          <BlockNote>{t("code.styleDisabled")}</BlockNote>
        ) : !load ? (
          <BlockNote>{t("code.stylesNotLoaded")}</BlockNote>
        ) : styles.length === 0 ? (
          <BlockNote>
            {t("code.noLuaBlocksBefore")}
            <code>space-style</code>
            {t("code.noStyleBlocksAfter")}
          </BlockNote>
        ) : (
          <BlockTable
            label={t("code.stylesLabel")}
            columns={[
              t("code.colStyle"),
              t("code.colPriority"),
              t("code.colRules"),
            ]}
          >
            {visible.map((s) => {
              const status = styleStatus(s);
              return (
                <BlockRow
                  key={s.ref}
                  block={s}
                  label={blocks.labels.get(s.ref) ?? { page: s.ref }}
                  status={status}
                  statusTitle={t(`code.styleStatus.${status}`)}
                  numbers={[s.priority, s.active ? s.rules : "–"]}
                  marker={
                    s.theme ? (
                      <span className="sb-wb-chip" title={s.theme}>
                        {t("code.themeChip", { name: s.themeName ?? "" })}
                      </span>
                    ) : null
                  }
                  onOpen={() =>
                    void openBlockSource(client, s, "space-style", styles)
                  }
                />
              );
            })}
          </BlockTable>
        )}
      </div>
      {load && styles.length > 0 ? (
        <div className="sb-wb-footer">
          <span>
            {t(applied.length === 1 ? "code.styleOne" : "code.styleMany", {
              count: applied.length,
            })}
          </span>
          {applied.length < styles.length ? (
            <span>
              {t("code.inactiveCount", {
                count: styles.length - applied.length,
              })}
            </span>
          ) : null}
          <span>
            {t(totalRules === 1 ? "code.ruleOne" : "code.ruleMany", {
              count: totalRules,
            })}
          </span>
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
