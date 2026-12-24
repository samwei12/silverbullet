import { t } from "../../i18n/index.ts";

/**
 * Says a setting differs from its default, saved or not, after the setting's
 * name. Where the setting can be edited, clicking it resets the setting
 * (until saved, like any other edit).
 */
export function ChangedMark(props: {
  name: string;
  writable: boolean;
  onReset: () => void;
}) {
  if (!props.writable) {
    return <span className="sb-wb-cfg-changed">{t("common.changed")}</span>;
  }
  return (
    <button
      type="button"
      className="sb-wb-cfg-changed"
      aria-label={t("common.resetNamedToDefault", { name: props.name })}
      title={t("common.changedTitle")}
      onClick={props.onReset}
    >
      {t("common.changed")}
    </button>
  );
}
