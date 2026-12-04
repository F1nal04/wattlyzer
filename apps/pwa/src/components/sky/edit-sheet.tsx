import type { ReactNode } from "react";
import { FONT_SANS, type SkyTheme } from "@wattlyzer/theme";
import { frostedGlass } from "@/components/sky/glass";
import { useEscapeKey } from "@/components/sky/primitives";
import { useI18n } from "@/lib/i18n";

export type EditSheetVariant = "sheet" | "panel";

// Shared bottom sheet used by solar-panel and shading editors.
// Close (X, scrim, Escape) dismisses. Solar commits through onChange as
// edits happen; shading drafts locally and commits on close.
//
// `variant: "panel"` is the same editor as a standing side panel for wide
// layouts: no scrim, no close button, and it fills whatever container the
// route gives it. Filter-free, like the rest of Settings.
export function SkyEditSheet({
  t,
  ariaLabel,
  eyebrow,
  title,
  onClose,
  variant = "sheet",
  children,
}: {
  t: SkyTheme;
  ariaLabel: string;
  eyebrow?: string;
  title: ReactNode;
  onClose: () => void;
  variant?: EditSheetVariant;
  children: ReactNode;
}) {
  if (variant === "panel") {
    return (
      <EditPanel t={t} ariaLabel={ariaLabel} eyebrow={eyebrow} title={title}>
        {children}
      </EditPanel>
    );
  }
  return (
    <EditSheet
      t={t}
      ariaLabel={ariaLabel}
      eyebrow={eyebrow}
      title={title}
      onClose={onClose}
    >
      {children}
    </EditSheet>
  );
}

function EditorHead({
  t,
  eyebrow,
  title,
  titleSize,
}: {
  t: SkyTheme;
  eyebrow?: string;
  title: ReactNode;
  titleSize: number;
}) {
  return (
    <div>
      {eyebrow && (
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.12em",
            color: t.fgMute,
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          {eyebrow}
        </div>
      )}
      <div
        style={{
          fontSize: titleSize,
          fontWeight: 600,
          lineHeight: 1.05,
          letterSpacing: "-0.025em",
          color: t.fg,
        }}
      >
        {title}
      </div>
    </div>
  );
}

function EditPanel({
  t,
  ariaLabel,
  eyebrow,
  title,
  children,
}: {
  t: SkyTheme;
  ariaLabel: string;
  eyebrow?: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={ariaLabel}
      style={{
        position: "absolute",
        inset: 0,
        fontFamily: FONT_SANS,
        background: t.glassBg,
        border: `1px solid ${t.glassBd}`,
        borderRadius: 28,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div style={{ padding: "24px 24px 0", flexShrink: 0 }}>
        <EditorHead t={t} eyebrow={eyebrow} title={title} titleSize={30} />
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          padding: "20px 24px 28px",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {children}
      </div>
    </section>
  );
}

function EditSheet({
  t,
  ariaLabel,
  eyebrow,
  title,
  onClose,
  children,
}: {
  t: SkyTheme;
  ariaLabel: string;
  eyebrow?: string;
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const { t: translate } = useI18n();
  useEscapeKey(onClose);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      style={{ position: "absolute", inset: 0, zIndex: 30, fontFamily: FONT_SANS }}
    >
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background:
            t.mode === "dark" ? "rgba(8,6,4,0.62)" : "rgba(26,20,16,0.42)",
          ...frostedGlass(2),
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          top: "calc(env(safe-area-inset-top, 0px) + 40px)",
          background: t.mode === "dark" ? "#1a1410" : "#fff8e7",
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          boxShadow: "0 -20px 60px rgba(0,0,0,0.25)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          animation: "sky-sheet-up 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div
          style={{
            width: 40,
            height: 4,
            borderRadius: 999,
            margin: "10px auto 14px",
            flexShrink: 0,
            background:
              t.mode === "dark" ? "rgba(255,255,255,0.18)" : "rgba(26,20,16,0.18)",
          }}
        />

        <div
          style={{
            padding: "0 22px",
            flexShrink: 0,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <EditorHead t={t} eyebrow={eyebrow} title={title} titleSize={26} />
          <button
            onClick={onClose}
            aria-label={translate("common.close")}
            style={{
              width: 36,
              height: 36,
              borderRadius: 999,
              flexShrink: 0,
              background: "transparent",
              border: `1px solid ${t.glassBd}`,
              color: t.fg,
              cursor: "pointer",
              fontSize: 16,
              lineHeight: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT_SANS,
            }}
          >
            ×
          </button>
        </div>

        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            padding: "18px 22px calc(env(safe-area-inset-bottom, 0px) + 28px)",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
