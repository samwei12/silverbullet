/** Maps a library's update-check state to the label and tone shown beside it. */
import { t } from "../../i18n/index.ts";
import type { LibraryCheck } from "./libraries_backend.ts";

export type LibraryStatus = {
  label: string;
  tone: "ok" | "update" | "warn" | "error";
  title?: string;
};

export function libraryStatusLabel(
  check: LibraryCheck | undefined,
): LibraryStatus | undefined {
  if (!check) return undefined;
  switch (check.state) {
    case "upToDate":
      return { label: t("libraries.status.upToDate"), tone: "ok" };
    case "remoteChanged":
    case "differs":
      return { label: t("libraries.status.updateAvailable"), tone: "update" };
    case "bothChanged":
      return { label: t("libraries.status.bothChanged"), tone: "warn" };
    case "localChanged":
      return { label: t("libraries.status.localChanged"), tone: "warn" };
    case "missing":
      return { label: t("libraries.status.missing"), tone: "error" };
    case "error":
      return {
        label: t("libraries.status.error"),
        tone: "error",
        title: check.error,
      };
  }
}
