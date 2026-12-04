import { useState, type CSSProperties, type ReactNode } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  skyTheme,
  type SkyTheme,
} from "@wattlyzer/theme";
import { hoursUntilEndOfLocalDay } from "@wattlyzer/core";
import { updateSettings, usePrefs, useSettings } from "@/lib/settings";
import { useNow } from "@/lib/use-now";
import { useGeolocation, useScheduling } from "@/lib/use-scheduling";
import { useSkyHour } from "@/lib/use-sky-hour";
import {
  NothingToSchedule,
  SkyAppBar,
  SkyIconBtn,
  SkyScreen,
  SkySwitch,
} from "@/components/sky/primitives";
import { WIcon } from "@/components/sky/icons";
import { azimuthKey } from "@/components/sky/rows";
import { ShadingModal } from "@/components/sky/shading-modal";
import { LanguageSwitch } from "@/components/sky/language";
import { useI18n } from "@/lib/i18n";
import { shadingRowValue } from "@/components/sky/shading";
import {
  bestSlotModeFromSignals,
  settingsPatchFromSolar,
  solarSettingsSubtitleKey,
} from "@/components/sky/solar";
import { SolarPanelsModal } from "@/components/sky/solar-modal";
import {
  WIDE_DETAIL_WIDTH,
  WIDE_MAIN_RIGHT,
  useLayout,
} from "@/lib/use-layout";
import packageJson from "../../package.json";

// One settings row: label left, control right, hairline below unless last.
const rowStyle = (t: SkyTheme, last?: boolean): CSSProperties => ({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 12,
  padding: "15px 16px",
  fontSize: 16,
  borderBottom: last ? "none" : `1px solid ${t.rule}`,
});

// The same row as a full-width button/link without native chrome.
const rowButtonStyle = (t: SkyTheme, last?: boolean): CSSProperties => ({
  width: "100%",
  background: "transparent",
  border: "none",
  borderRadius: 0,
  cursor: "pointer",
  textAlign: "left",
  color: t.fg,
  fontFamily: "inherit",
  textDecoration: "none",
  ...rowStyle(t, last),
});

export const Route = createFileRoute("/settings")({
  component: SettingsScreen,
});

function SetGroup({
  title,
  subtitle,
  children,
  active = false,
  t,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Wide layout: this group's editor is the one open in the side panel. */
  active?: boolean;
  t: SkyTheme;
}) {
  return (
    <section style={{ marginBottom: 28 }}>
      <h2
        style={{
          margin: "0 0 8px 4px",
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: t.fgDim,
        }}
      >
        {title}
      </h2>
      <div
        style={{
          // Safari can defer or stale-cache backdrop-filter layers in this
          // scroll view. The translucent fill keeps the glass appearance
          // without making the settings content depend on a later repaint.
          background: t.glassBg,
          borderRadius: 20,
          border: `1px solid ${t.glassBd}`,
          // Drawn inside the card: an outer ring is clipped at the sides by
          // the scrolling list.
          outline: active ? `2px solid ${t.fg}` : "none",
          outlineOffset: -2,
          overflow: "hidden",
        }}
      >
        {subtitle && (
          <div
            style={{
              padding: "14px 16px",
              fontSize: 14,
              lineHeight: 1.4,
              color: t.fgDim,
              borderBottom: `1px solid ${t.rule}`,
            }}
          >
            {subtitle}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

function SetRow({
  label,
  value,
  t,
  last,
  onClick,
}: {
  label: string;
  value: string;
  t: SkyTheme;
  last?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{ ...rowStyle(t, last), cursor: onClick ? "pointer" : "default" }}
    >
      <span style={{ color: t.fg, fontWeight: 500, whiteSpace: "nowrap" }}>{label}</span>
      <span
        style={{
          color: t.fg,
          fontSize: 14,
          fontWeight: 600,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
          textAlign: "right",
        }}
      >
        {value}
      </span>
    </div>
  );
}

function SetToggleRow({
  label,
  detail,
  on,
  onToggle,
  t,
  last,
}: {
  label: string;
  detail: string;
  on: boolean;
  onToggle: () => void;
  t: SkyTheme;
  last?: boolean;
}) {
  return (
    <button onClick={onToggle} style={rowButtonStyle(t, last)}>
      <div style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ fontWeight: 500, color: t.fg, whiteSpace: "nowrap" }}>{label}</div>
        <div
          style={{
            fontSize: 13,
            color: t.fgDim,
            marginTop: 2,
            // Let long descriptions (e.g. the Dark mode hint) wrap instead of
            // overflowing the minWidth:0 column and running under the switch.
            overflowWrap: "anywhere",
          }}
        >
          {detail}
        </div>
      </div>
      <SkySwitch checked={on} t={t} />
    </button>
  );
}

function SetControlRow({
  label,
  detail,
  control,
  t,
  last,
}: {
  label: string;
  detail?: string;
  control: ReactNode;
  t: SkyTheme;
  last?: boolean;
}) {
  return (
    <div style={rowStyle(t, last)}>
      <div style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ fontWeight: 500, color: t.fg }}>{label}</div>
        {detail && (
          <div
            style={{
              fontSize: 13,
              color: t.fgDim,
              marginTop: 2,
              overflowWrap: "anywhere",
            }}
          >
            {detail}
          </div>
        )}
      </div>
      {control}
    </div>
  );
}

function LinkRow({
  label,
  t,
  last,
  onClick,
  href,
}: {
  label: string;
  t: SkyTheme;
  last?: boolean;
  onClick?: () => void;
  href?: string;
}) {
  const inner = (
    <>
      <span style={{ color: t.fg, fontWeight: 500, whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ color: t.fgMute, fontSize: 14 }}>›</span>
    </>
  );
  const style = rowButtonStyle(t, last);
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" style={style}>
        {inner}
      </a>
    );
  }
  return (
    <button onClick={onClick} style={style}>
      {inner}
    </button>
  );
}

function SettingsScreen() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { prefs } = usePrefs();
  const now = useNow();
  const { t: translate, decimal, integer } = useI18n();
  const { position } = useGeolocation();
  const layout = useLayout();
  // Which editor is open. Narrow: a sheet, or none. Wide: a standing side
  // panel, so one is always shown and solar is the default.
  const [editor, setEditor] = useState<"solar" | "shading" | null>(null);
  const panelEditor = layout.wide ? (editor ?? "solar") : null;
  const openSolar = () => setEditor("solar");
  const openShading = () => setEditor("shading");
  // Keep the sky and any in-flight forecast on the values from when this
  // screen opened. Live sheet edits must not refetch solar or rescore slots;
  // home does that when you go back.
  const [scheduleSettings] = useState(settings);
  const searchTimespanHours =
    prefs.searchWindow === "eod"
      ? hoursUntilEndOfLocalDay(now)
      : parseInt(prefs.searchWindow, 10);
  const { schedulingResult } = useScheduling(
    position,
    prefs.duration,
    searchTimespanHours,
    now,
    scheduleSettings,
  );
  // Same hour as home: the recommended slot, or now until a slot exists.
  // Dark mode then switches every page onto the current local hour.
  const themeHour = useSkyHour(
    schedulingResult ? schedulingResult.bestTime.getHours() : now.getHours(),
  );
  const t = skyTheme(themeHour);
  const solarEnabled = settings.solarPanels;
  const canSchedule = solarEnabled || settings.dynamicTariff;

  const solarEditor = (variant: "sheet" | "panel") => (
    <SolarPanelsModal
      t={t}
      value={settings}
      eyebrow={translate("settings.eyebrow.solar")}
      onChange={(next) => updateSettings(settingsPatchFromSolar(next, settings))}
      onClose={() => setEditor(null)}
      variant={variant}
    />
  );
  const shadingEditor = (variant: "sheet" | "panel") => (
    <ShadingModal
      t={t}
      value={settings}
      eyebrow={translate("settings.eyebrow.shading")}
      onChange={updateSettings}
      onClose={() => setEditor(null)}
      variant={variant}
    />
  );

  return (
    <SkyScreen t={t} wide={layout.wide}>
      <SkyAppBar
        t={t}
        left={
          <SkyIconBtn
            t={t}
            label={translate("common.back")}
            onClick={() => navigate({ to: "/" })}
          >
            <WIcon name="back" />
          </SkyIconBtn>
        }
      />

      <div
        style={{
          position: "absolute",
          top: "calc(env(safe-area-inset-top, 0px) + 64px)",
          left: 20,
          right: layout.wide ? WIDE_MAIN_RIGHT : 20,
          bottom: 0,
          overflowY: "auto",
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 32px)",
          WebkitOverflowScrolling: "touch",
        }}
      >
        <h1
          style={{
            margin: "8px 0 28px",
            fontSize: 34,
            fontWeight: 600,
            letterSpacing: "-0.03em",
            color: t.fg,
          }}
        >
          {translate("settings.title")}
        </h1>

        {!canSchedule && (
          <div style={{ marginBottom: 22 }}>
            <NothingToSchedule t={t} />
          </div>
        )}

        <SetGroup
          active={panelEditor === "solar"}
          title={translate("settings.solar.title")}
          subtitle={translate(
            solarSettingsSubtitleKey(solarEnabled, settings.dynamicTariff),
          )}
          t={t}
        >
          {solarEnabled ? (
            <>
              <SetRow
                label={translate("settings.solar.peakPower")}
                value={translate("unit.kwp", { value: decimal(settings.kwh) })}
                t={t}
                onClick={() => openSolar()}
              />
              <SetRow
                label={translate("settings.solar.azimuth")}
                value={`${translate("unit.degrees", {
                  value: integer(settings.azimut),
                })} ${translate(azimuthKey(settings.azimut))}`}
                t={t}
                onClick={() => openSolar()}
              />
              <SetRow
                label={translate("settings.solar.tilt")}
                value={translate("unit.degrees", {
                  value: integer(settings.angle),
                })}
                t={t}
                last
                onClick={() => openSolar()}
              />
            </>
          ) : (
            <SetRow
              label={translate("settings.solar.status")}
              value={translate("common.off")}
              t={t}
              last
              onClick={() => openSolar()}
            />
          )}
        </SetGroup>

        <SetGroup
          active={panelEditor === "shading"}
          title={translate("settings.tariffShading.title")}
          t={t}
        >
          <SetToggleRow
            label={translate("settings.tariff.dynamic")}
            detail={translate("settings.tariff.detail")}
            on={settings.dynamicTariff}
            onToggle={() => {
              const next = !settings.dynamicTariff;
              updateSettings({
                dynamicTariff: next,
                bestSlotMode:
                  bestSlotModeFromSignals(solarEnabled, next) ?? "price-only",
              });
            }}
            t={t}
          />
          <SetRow
            label={translate("shading.morning.title")}
            value={shadingRowValue("morning", settings, translate)}
            t={t}
            onClick={() => openShading()}
          />
          <SetRow
            label={translate("shading.evening.title")}
            value={shadingRowValue("evening", settings, translate)}
            t={t}
            last
            onClick={() => openShading()}
          />
        </SetGroup>

        <SetGroup title={translate("settings.appearance.title")} t={t}>
          <SetToggleRow
            label={translate("settings.appearance.darkMode")}
            detail={translate("settings.appearance.darkModeDetail")}
            on={settings.currentTimeSky}
            onToggle={() =>
              updateSettings({ currentTimeSky: !settings.currentTimeSky })
            }
            t={t}
          />
          <SetToggleRow
            label={translate("settings.appearance.nerdMode")}
            detail={translate("settings.appearance.nerdModeDetail")}
            on={settings.nerdMode}
            onToggle={() => updateSettings({ nerdMode: !settings.nerdMode })}
            t={t}
          />
          <SetControlRow
            label={translate("settings.language.title")}
            control={<LanguageSwitch t={t} />}
            t={t}
            last
          />
        </SetGroup>

        <SetGroup title={translate("settings.more.title")} t={t}>
          <LinkRow
            label={translate("settings.more.privacy")}
            t={t}
            onClick={() => navigate({ to: "/privacy" })}
          />
          <LinkRow
            label={translate("settings.more.legal")}
            t={t}
            onClick={() => navigate({ to: "/legal" })}
          />
          <LinkRow
            label={translate("settings.more.github")}
            t={t}
            last
            href="https://github.com/F1nal04/wattlyzer"
          />
        </SetGroup>

        <div
          style={{
            marginTop: 18,
            fontSize: 12,
            color: t.fgMute,
            letterSpacing: "0.02em",
            textAlign: "center",
          }}
        >
          {translate("settings.footer", { version: packageJson.version })}
        </div>
      </div>

      {layout.wide ? (
        <div
          style={{
            position: "absolute",
            top: "calc(env(safe-area-inset-top, 0px) + 16px)",
            bottom: "calc(env(safe-area-inset-bottom, 0px) + 24px)",
            right: 24,
            width: `calc(${WIDE_DETAIL_WIDTH} - 24px)`,
          }}
        >
          {panelEditor === "shading" ? shadingEditor("panel") : solarEditor("panel")}
        </div>
      ) : (
        <>
          {editor === "solar" && solarEditor("sheet")}
          {editor === "shading" && shadingEditor("sheet")}
        </>
      )}
    </SkyScreen>
  );
}
