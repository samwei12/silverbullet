import { Button } from "@silverbulletmd/silverbullet/ui";
import { useEffect, useRef, useState } from "preact/hooks";
import {
  CONFIG_PAGE,
  CONFIG_PATH,
} from "../../config_management/config_page.ts";
import { t, tConfigCategory, useLocale } from "../../i18n/index.ts";
import { openRef } from "../shared/action.ts";
import { BlockNote } from "../shared/block_ui.tsx";
import {
  SectionSidebar,
  type SidebarItem,
  useNarrow,
} from "../shared/section_sidebar.tsx";
import { useModel } from "../shared/use_model.ts";
import { readOnlyNote } from "../shared/write_access.ts";
import type { TabProps } from "../tab.ts";
import type { Section } from "./configuration_model.ts";
import { KeyBindingsSection } from "./key_bindings_section.tsx";
import { OptionsSection } from "./options_section.tsx";

export function ConfigurationView({
  client,
  configuration: model,
  focusTarget,
  showing,
}: TabProps) {
  useLocale();
  useModel(model);
  const [phrases, setPhrases] = useState<Record<Section, string>>({
    configuration: "",
    keyBindings: "",
  });
  const filterInput = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const narrow = useNarrow(root);

  useEffect(() => {
    const el = filterInput.current;
    return el ? focusTarget(el) : undefined;
  }, [focusTarget]);

  // A field still being typed in is saved when the tab is left
  useEffect(() => {
    if (!showing) void model.save();
  }, [showing]);

  const { section, index, source } = model;
  const phrase = phrases[section];
  const note = source && readOnlyNote(source.access, t("config.readOnlyNote"));
  // Edits that a broken block or a failed save keeps from being saved
  const stuck =
    model.dirty &&
    !model.saving &&
    !!(model.managedBlockError || model.saveError);

  const fieldCount = Object.values(index.categoryMap).reduce(
    (n, fields) => n + fields.length,
    0,
  );
  const commandNames = Object.values(source?.commands ?? {}).filter(
    (c) => !c.hide,
  );
  const items: SidebarItem<Section>[] = [
    {
      key: "configuration",
      label: t("config.section.configuration"),
      count: fieldCount,
      children: index.sortedCategoryNames.map((name) => ({
        key: name,
        label: tConfigCategory(name),
        count: index.categoryMap[name].length,
      })),
    },
    {
      key: "keyBindings",
      label: t("config.section.keyBindings"),
      count: commandNames.length,
    },
  ];

  const scrollToCategory = (name: string) => {
    body.current
      ?.querySelector(`[data-category="${CSS.escape(name)}"]`)
      ?.scrollIntoView({ block: "start" });
  };

  const modifiedCount = Object.values(index.categoryMap)
    .flat()
    .filter((f) => model.isModified(f.path)).length;
  const reboundCount = Object.keys(model.pending.commands).length;
  const unsaved = model.unsavedCount;

  const placeholder =
    section === "configuration"
      ? t("config.filterOptions")
      : t("config.filterCommands");

  return (
    <div className="sb-workbench sb-wb-configuration" ref={root}>
      <div className="sb-wb-cfg-layout">
        <SectionSidebar
          label={t("config.sectionsLabel")}
          items={items}
          active={section}
          compact={narrow}
          onSelect={(s) => model.showSection(s)}
          onSelectChild={scrollToCategory}
        />
        <div className="sb-wb-cfg-main">
          <div className="sb-wb-toolbar">
            <input
              ref={filterInput}
              type="search"
              className="sb-wb-filter"
              placeholder={placeholder}
              aria-label={placeholder}
              autocapitalize="off"
              autocorrect="off"
              spellcheck={false}
              value={phrase}
              onInput={(e) => {
                const value = e.currentTarget.value;
                setPhrases((p) => ({ ...p, [section]: value }));
              }}
            />
          </div>
          {note && model.ready && <BlockNote>{note}</BlockNote>}
          {model.managedBlockError && (
            <div className="sb-wb-cfg-error">{model.managedBlockError}</div>
          )}
          {model.loadError && (
            <div className="sb-wb-cfg-error">{model.loadError}</div>
          )}
          {model.saveError && (
            <div className="sb-wb-cfg-error">{model.saveError}</div>
          )}
          {stuck && (
            <div className="sb-wb-cfg-unsaved">
              <span>
                {t(unsaved === 1 ? "config.unsavedOne" : "config.unsavedMany", {
                  count: unsaved.toLocaleString(),
                })}
                {model.managedBlockError
                  ? t(
                      unsaved === 1
                        ? "config.unsavedBlockSuffixOne"
                        : "config.unsavedBlockSuffixMany",
                    )
                  : "."}
              </span>
              {!model.managedBlockError && (
                <Button onClick={() => void model.save()}>
                  {t("common.retry")}
                </Button>
              )}
              <Button onClick={() => model.discard()}>
                {t("common.discard")}
              </Button>
            </div>
          )}
          <div className="sb-workbench-body" ref={body}>
            {!model.ready ? (
              model.loadError ? null : (
                <BlockNote>{t("common.loading")}</BlockNote>
              )
            ) : section === "configuration" ? (
              <OptionsSection
                client={client}
                model={model}
                phrase={phrase}
                showing={showing}
              />
            ) : (
              <KeyBindingsSection
                client={client}
                model={model}
                phrase={phrase}
                showing={showing}
              />
            )}
          </div>
          <div className="sb-wb-footer">
            <span>
              {section === "configuration"
                ? t(
                    fieldCount === 1 ? "config.optionOne" : "config.optionMany",
                    {
                      count: fieldCount.toLocaleString(),
                    },
                  )
                : t(
                    commandNames.length === 1
                      ? "config.commandOne"
                      : "config.commandMany",
                    { count: commandNames.length.toLocaleString() },
                  )}
            </span>
            <span>
              {section === "configuration"
                ? t("config.modifiedCount", {
                    count: modifiedCount.toLocaleString(),
                  })
                : t("config.reboundCount", {
                    count: reboundCount.toLocaleString(),
                  })}
            </span>
            {model.saving && <span>{t("common.saving")}</span>}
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
      </div>
    </div>
  );
}
