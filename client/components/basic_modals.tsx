import { Button, ButtonLink, Input } from "@silverbulletmd/silverbullet/ui";
import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import type { DeviceCode } from "../auth/device_flow.ts";
import { t, useLocale } from "../i18n/index.ts";

export function Prompt({
  message,
  defaultValue,
  password,
  callback,
}: {
  message: string;
  defaultValue?: string;
  password?: boolean;
  callback: (value?: string) => void;
}) {
  useLocale();
  const [text, setText] = useState(defaultValue || "");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const input = inputRef.current;
    if (input) {
      input.focus();
      const end = input.value.length;
      input.setSelectionRange(end, end); // caret at end of default value
    }
  }, []);
  const returnEl = (
    <AlwaysShownModal
      onCancel={() => {
        callback();
      }}
    >
      <div className="sb-prompt">
        <label>{message}</label>
        <Input
          inputRef={inputRef}
          class="sb-prompt-input"
          type={password ? "password" : "text"}
          autoComplete="off"
          value={text}
          onInput={(e) => setText(e.currentTarget.value)}
          onConfirm={(value) => callback(value)}
          onExit={() => callback()}
        />
        <div className="sb-prompt-buttons">
          <Button
            shortcut="esc"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              callback();
            }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            variant="primary"
            shortcut="⏎"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              callback(text);
            }}
          >
            {t("common.ok")}
          </Button>
        </div>
      </div>
    </AlwaysShownModal>
  );

  return returnEl;
}

export function Confirm({
  message,
  destructive,
  callback,
}: {
  message: string;
  destructive?: boolean;
  callback: (value: boolean) => void;
}) {
  useLocale();
  const okButtonRef = useRef<HTMLButtonElement>(null);
  setTimeout(() => {
    okButtonRef.current?.focus();
  });
  const returnEl = (
    <AlwaysShownModal
      onCancel={() => {
        callback(false);
      }}
    >
      <div className="sb-prompt">
        <label>{message}</label>
        <div className="sb-prompt-buttons">
          <Button
            shortcut="esc"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              callback(false);
            }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            buttonRef={okButtonRef}
            autofocus
            variant={destructive ? "danger" : "primary"}
            shortcut="⏎"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              callback(true);
            }}
          >
            {t("common.ok")}
          </Button>
        </div>
      </div>
    </AlwaysShownModal>
  );

  return returnEl;
}

function renderWithDeviceUrl(
  key: "modal.deviceCodeWithComplete" | "modal.deviceCodeBasic",
  url: string,
) {
  const sentinel = "\u0000";
  const parts = t(key, { url: sentinel }).split(sentinel);
  if (parts.length < 2) {
    return t(key, { url });
  }
  return (
    <>
      {parts[0]}
      <span className="sb-device-url">{url}</span>
      {parts.slice(1).join(url)}
    </>
  );
}

export function DeviceCodeModal({
  code,
  onCancel,
}: {
  code: DeviceCode;
  onCancel: () => void;
}) {
  useLocale();
  const [copied, setCopied] = useState(false);
  return (
    <AlwaysShownModal onCancel={onCancel}>
      <div className="sb-prompt">
        {code.verificationUriComplete ? (
          // The Open link carries the code, so there is nothing to type here;
          // the bare URL is for approving on another device
          <label>
            {renderWithDeviceUrl(
              "modal.deviceCodeWithComplete",
              code.verificationUri,
            )}
          </label>
        ) : (
          <label>
            {renderWithDeviceUrl("modal.deviceCodeBasic", code.verificationUri)}
          </label>
        )}
        <div className="sb-device-code">{code.userCode}</div>
        <div className="sb-prompt-buttons">
          <ButtonLink
            href={code.verificationUriComplete ?? code.verificationUri}
            target="_blank"
            rel="noopener"
          >
            {t("common.open")}
          </ButtonLink>
          <Button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              navigator.clipboard?.writeText(code.userCode);
              setCopied(true);
            }}
          >
            {copied ? t("common.copied") : t("modal.copyCode")}
          </Button>
          <Button
            shortcut="esc"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onCancel();
            }}
          >
            {t("common.cancel")}
          </Button>
        </div>
        <div>{t("modal.waitingForApproval")}</div>
      </div>
    </AlwaysShownModal>
  );
}

export function AlwaysShownModal({
  children,
  onCancel,
}: {
  children: ComponentChildren;
  onCancel?: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      className="sb-modal-box"
      onCancel={(e: Event) => {
        e.preventDefault();
        onCancel?.();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
      }}
      ref={dialogRef}
    >
      {children}
    </dialog>
  );
}
