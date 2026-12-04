import type { CSSProperties, ReactNode } from "react";
import type { SkyTheme } from "@wattlyzer/theme";
import type {
  BestSlotMode,
  SchedulingResult,
  TopSlotsResult,
} from "@wattlyzer/core";
import {
  formatRange,
  nerdStats,
  topWindows,
} from "@/components/sky/home";
import { WIcon } from "@/components/sky/icons";
import { SkyIconBtn } from "@/components/sky/primitives";
import { QuickControls } from "@/components/sky/quick-sheet";
import { useI18n } from "@/lib/i18n";
import { useNow } from "@/lib/use-now";

// Translucent theme fill without a backdrop filter: on home the duration dock
// stays the only frosted surface.
function cardStyle(t: SkyTheme): CSSProperties {
  return {
    background: t.glassBg,
    border: `1px solid ${t.glassBd}`,
    borderRadius: 22,
  };
}

function SectionLabel({ t, children }: { t: SkyTheme; children: ReactNode }) {
  return (
    <h2
      style={{
        margin: "0 4px 8px",
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color: t.fgDim,
      }}
    >
      {children}
    </h2>
  );
}

// Right column of the wide home: what a phone keeps behind taps. The pick's
// averages (no nerd-mode toggle needed when there is room), the ranked
// windows, and the quick controls inline instead of as a bottom sheet.
export function WideDetails({
  t,
  result,
  topSlots,
  mode,
  duration,
  compact,
  onOpenSettings,
}: {
  t: SkyTheme;
  result: SchedulingResult | null;
  topSlots: TopSlotsResult | null;
  mode: BestSlotMode;
  duration: number;
  compact: boolean;
  onOpenSettings: () => void;
}) {
  const now = useNow(60_000);
  const { t: translate, decimal, locale } = useI18n();
  const stats = result ? nerdStats(result, mode) : null;
  const windows = result ? topWindows(result, topSlots, mode) : [];
  const date = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(now);
  const gap = compact ? 12 : 18;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflowY: "auto",
        WebkitOverflowScrolling: "touch",
        padding: `calc(env(safe-area-inset-top, 0px) + 16px) 24px calc(env(safe-area-inset-bottom, 0px) + ${compact ? 20 : 32}px) 0`,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap,
      }}
    >
      <div
        style={{
          minHeight: 44,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: 15, fontWeight: 600, color: t.fgDim }}>
          {date}
        </span>
        <div style={{ marginRight: -11 }}>
          <SkyIconBtn
            t={t}
            label={translate("settings.title")}
            onClick={onOpenSettings}
          >
            <WIcon name="settings" />
          </SkyIconBtn>
        </div>
      </div>

      {stats && (
        <section style={{ flexShrink: 0 }}>
          {!compact && <SectionLabel t={t}>{translate("home.wide.behindPick")}</SectionLabel>}
          <div
            aria-label={compact ? translate("home.wide.behindPick") : undefined}
            style={{
              ...cardStyle(t),
              padding: compact ? "12px 16px" : "16px 18px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: 12,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {stats.productionKwh !== undefined && (
              <Stat
                t={t}
                compact={compact}
                value={translate("unit.kwh", {
                  value: decimal(stats.productionKwh, 1),
                })}
                label={translate("home.nerd.production")}
              />
            )}
            {stats.priceCentsPerKwh !== undefined && (
              <Stat
                t={t}
                compact={compact}
                value={translate("unit.ctPerKwh", {
                  value: decimal(stats.priceCentsPerKwh, 1),
                })}
                label={translate("home.nerd.price")}
              />
            )}
          </div>
        </section>
      )}

      {windows.length > 0 && (
        <section style={{ flexShrink: 0 }}>
          <SectionLabel t={t}>{translate("home.wide.topWindows")}</SectionLabel>
          <ol
            style={{
              ...cardStyle(t),
              margin: 0,
              padding: 0,
              listStyle: "none",
              overflow: "hidden",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {windows.map((row, i) => (
              <li
                key={row.startTime.getTime()}
                aria-current={row.best ? "true" : undefined}
                style={{
                  minHeight: compact ? 44 : 52,
                  padding: "0 16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  borderBottom:
                    i < windows.length - 1 ? `1px solid ${t.rule}` : "none",
                  background: row.best ? t.chipBg : "transparent",
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: compact ? 15 : 16,
                    fontWeight: 600,
                    color: t.fg,
                    whiteSpace: "nowrap",
                  }}
                >
                  <span
                    role={row.best ? "img" : undefined}
                    aria-label={row.best ? translate("home.wide.pick") : undefined}
                    aria-hidden={row.best ? undefined : true}
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      flexShrink: 0,
                      background: row.best
                        ? result?.reason === "solar"
                          ? t.mode === "light"
                            ? t.sunOuter
                            : t.sunMid
                          : t.saves
                        : "transparent",
                    }}
                  />
                  {formatRange(row.startTime, duration)}
                </span>
                <span
                  style={{
                    fontSize: compact ? 13 : 14,
                    fontWeight: 500,
                    color: t.fgDim,
                    whiteSpace: "nowrap",
                  }}
                >
                  {[
                    row.productionKwh !== undefined
                      ? translate("unit.kwh", { value: decimal(row.productionKwh, 1) })
                      : null,
                    row.priceCentsPerKwh !== undefined
                      ? translate("unit.ctPerKwh", {
                          value: decimal(row.priceCentsPerKwh, 1),
                        })
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section style={{ flexShrink: 0 }}>
        <SectionLabel t={t}>{translate("quick.title")}</SectionLabel>
        <div style={{ ...cardStyle(t), padding: compact ? 14 : 18 }}>
          <QuickControls t={t} compact={compact} />
        </div>
      </section>
    </div>
  );
}

function Stat({
  t,
  compact,
  value,
  label,
}: {
  t: SkyTheme;
  compact: boolean;
  value: string;
  label: string;
}) {
  return (
    <div>
      <div
        style={{
          fontSize: compact ? 22 : 26,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          color: t.fg,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: compact ? 12 : 13, fontWeight: 500, color: t.fgDim }}>
        {label}
      </div>
    </div>
  );
}
