import type { ReactNode } from "react";
import { FONT_SANS, type SkyTheme } from "@wattlyzer/theme";
import { usePrefs, useSettings } from "@/lib/settings";
import {
  solarModeUnavailableHintKey,
} from "@/components/sky/solar";
import {
  Display,
  Field,
  SearchWindowSeg,
  SkyModeSeg,
  SkySlider,
  useEscapeKey,
} from "@/components/sky/primitives";
import { useI18n } from "@/lib/i18n";

// Sliding-up Quick controls sheet (design "A2"): Mode → Min solar → Search window.
export function QuickSheet({ t, onClose }: { t: SkyTheme; onClose: () => void }) {
  const { t: translate } = useI18n();
  useEscapeKey(onClose);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={translate("quick.title")}
      style={{ position: "absolute", inset: 0, zIndex: 20, fontFamily: FONT_SANS }}
    >
      {/* scrim over the dimmed home */}
      <div
        onClick={onClose}
        style={{ position: "absolute", inset: 0, background: "rgba(26,20,16,0.32)" }}
      />

      {/* sheet — a flat fill from the theme's page colour, filter-free */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          background: t.pageBg[1],
          color: t.fg,
          borderRadius: "28px 28px 0 0",
          padding: "10px 20px calc(env(safe-area-inset-bottom, 0px) + 40px)",
          boxShadow: "0 -16px 40px rgba(0,0,0,0.2)",
          animation: "sky-sheet-up 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div
          style={{
            width: 36,
            height: 4,
            borderRadius: 2,
            background:
              t.mode === "dark" ? "rgba(255,255,255,0.3)" : "rgba(26,20,16,0.18)",
            margin: "0 auto 18px",
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>
            {translate("quick.title")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            style={{
              height: 44,
              padding: "0 18px",
              borderRadius: 999,
              border: "none",
              cursor: "pointer",
              background: t.fg,
              color: t.mode === "dark" ? "#1a1410" : "#fff8e7",
              fontFamily: "inherit",
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            {translate("common.done")}
          </button>
        </div>

        <QuickControls t={t} />
      </div>
    </div>
  );
}

// The sheet's body on its own, so the wide layout can show it inline instead
// of behind the sliders button. `compact` puts the two segmented controls'
// labels beside them for short viewports (passport folds).
export function QuickControls({
  t,
  compact = false,
}: {
  t: SkyTheme;
  compact?: boolean;
}) {
  const { settings, updateSettings } = useSettings();
  const { prefs, updatePrefs } = usePrefs();
  const { t: translate, decimal } = useI18n();
  const solarEnabled = settings.solarPanels;
  const modeHintKey = solarModeUnavailableHintKey(
    solarEnabled,
    settings.dynamicTariff,
  );

  const modeSeg = (
    <SkyModeSeg
      value={settings.bestSlotMode}
      solarEnabled={solarEnabled}
      dynamicTariff={settings.dynamicTariff}
      onChange={(v) => updateSettings({ bestSlotMode: v })}
      t={t}
    />
  );
  const modeHint = modeHintKey && (
    <div
      style={{
        fontSize: 12.5,
        color: t.fgMute,
        letterSpacing: "0.02em",
        marginTop: 8,
      }}
    >
      {translate(modeHintKey)}
    </div>
  );
  const windowSeg = (
    <SearchWindowSeg
      value={prefs.searchWindow}
      t={t}
      onChange={(v) => updatePrefs({ searchWindow: v })}
    />
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: compact ? 14 : 24 }}>
      {compact ? (
        <InlineField label={translate("quick.mode")} t={t}>
          {modeSeg}
          {modeHint}
        </InlineField>
      ) : (
        <Field label={translate("quick.mode")} t={t}>
          {modeSeg}
          {modeHint}
        </Field>
      )}

      <Field
        label={translate("quick.minSolar")}
        right={
          <Display t={t}>
            {translate("unit.kwh", { value: decimal(settings.minKwh / 1000) })}
          </Display>
        }
        t={t}
      >
        <SkySlider
          value={settings.minKwh / 1000}
          min={0.5}
          max={3.0}
          step={0.1}
          t={t}
          labels={[decimal(0.5), translate("unit.kwh", { value: decimal(3) })]}
          onChange={(v) => updateSettings({ minKwh: Math.round(v * 1000) })}
        />
      </Field>

      {compact ? (
        <InlineField label={translate("quick.searchWindow")} t={t}>
          {windowSeg}
        </InlineField>
      ) : (
        <Field label={translate("quick.searchWindow")} t={t}>
          {windowSeg}
        </Field>
      )}
    </div>
  );
}

function InlineField({
  label,
  t,
  children,
}: {
  label: string;
  t: SkyTheme;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "84px minmax(0, 1fr)",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: t.fgMute,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          lineHeight: 1.2,
        }}
      >
        {label}
      </div>
      <div>{children}</div>
    </div>
  );
}
