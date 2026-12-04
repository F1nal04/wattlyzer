import { useEffect, type CSSProperties, type ReactNode } from "react";
import {
  FONT_SANS,
  type SkyTheme,
} from "@wattlyzer/theme";
import {
  isBestSlotModeSelectable,
  NOTHING_TO_SCHEDULE,
} from "@/components/sky/solar";
import type { BestSlotMode, SearchWindow } from "@/lib/settings";
import { useI18n, type MessageKey } from "@/lib/i18n";

// Close sheets/modals on Escape
export function useEscapeKey(onEscape: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onEscape]);
}

// Eyebrow / display headline / lede, the standing head of every text screen.
export function SkyPageHead({
  t,
  eyebrow,
  title,
  lede,
}: {
  t: SkyTheme;
  eyebrow?: string;
  // A node, not a string + emphasis pair: the emphasised fragment sits
  // wherever the translation puts it.
  title: ReactNode;
  lede: string;
}) {
  return (
    <>
      {eyebrow && (
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.12em",
            color: t.fgMute,
            textTransform: "uppercase",
            marginBottom: 10,
          }}
        >
          {eyebrow}
        </div>
      )}
      <div
        style={{
          fontSize: 32,
          fontWeight: 600,
          lineHeight: 1.05,
          letterSpacing: "-0.025em",
          color: t.fg,
        }}
      >
        {title}
      </div>
      <div
        style={{ marginTop: 8, fontSize: 14, color: t.fgDim, lineHeight: 1.5 }}
      >
        {lede}
      </div>
    </>
  );
}

// The "nothing to schedule" notice: no panels and no tariff means there is
// no signal to rank by. Settings and onboarding both show it.
export function NothingToSchedule({ t }: { t: SkyTheme }) {
  const { t: translate } = useI18n();
  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          fontSize: 22,
          fontWeight: 600,
          lineHeight: 1.15,
          letterSpacing: "-0.025em",
          color: t.fg,
        }}
      >
        {translate(NOTHING_TO_SCHEDULE.title)}
      </div>
      <div
        style={{ marginTop: 6, fontSize: 13, color: t.fgDim, lineHeight: 1.45 }}
      >
        {translate(NOTHING_TO_SCHEDULE.body)}
      </div>
    </div>
  );
}

// Numbered step badge (install guides, onboarding "how it works").
export function CircleNum({ n, t }: { n: number; t: SkyTheme }) {
  return (
    <div
      style={{
        width: 44,
        height: 44,
        borderRadius: 999,
        flexShrink: 0,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: t.mode === "dark" ? "rgba(255,255,255,0.92)" : "#1a1410",
        color: t.mode === "dark" ? "#1a1410" : "#fff8e7",
        fontSize: 20,
        fontWeight: 600,
        letterSpacing: "-0.025em",
      }}
    >
      {n}
    </div>
  );
}

// Full-viewport screen wrapper painted with the theme's sky gradient. The
// design canvas was a 360x780 phone frame; in the real app the sky fills the
// viewport and content is capped for desktop.
// `wide` lifts the 430px phone cap for the two-column layout (see
// `useLayout`); everything else keeps the centred phone column.
export function SkyScreen({
  t,
  wide = false,
  children,
}: {
  t: SkyTheme;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: `linear-gradient(180deg, ${t.sky[0]} 0%, ${t.sky[1]} 55%, ${t.sky[2]} 100%)`,
        fontFamily: FONT_SANS,
        color: t.fg,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: wide ? 1440 : 430,
          height: "100%",
          margin: "0 auto",
          overflow: "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function Hills({
  t,
  height = "32%",
  opacity = 0.72,
}: {
  t: SkyTheme;
  height?: string;
  opacity?: number;
}) {
  const c3 = t.sky[2];
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height,
        background: `radial-gradient(ellipse 70% 60% at 20% 100%, ${c3} 50%, transparent 51%),
          radial-gradient(ellipse 80% 70% at 70% 100%, ${c3} 55%, transparent 56%),
          radial-gradient(ellipse 60% 55% at 100% 100%, ${c3} 50%, transparent 51%)`,
        filter: "brightness(0.85) saturate(1.1)",
        opacity,
      }}
    />
  );
}

const invisibleRangeStyle: CSSProperties = {
  WebkitAppearance: "none",
  appearance: "none",
  position: "absolute",
  left: -12,
  right: -12,
  top: 0,
  width: "calc(100% + 24px)",
  height: 34,
  margin: 0,
  background: "transparent",
  outline: "none",
  opacity: 0.001,
  cursor: "pointer",
  zIndex: 2,
};

// Sky-themed slider — flat track, solid disc thumb, mono tick labels.
// An invisible native range input on top handles the interaction.
export function SkySlider({
  value,
  min = 1,
  max = 5,
  step = 1,
  t,
  labels,
  onChange,
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  t: SkyTheme;
  labels?: (string | number)[];
  onChange: (value: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const ticks =
    labels || Array.from({ length: max - min + 1 }, (_, i) => min + i);
  return (
    <div
      style={{
        position: "relative",
        height: 50,
        display: "flex",
        alignItems: "flex-start",
        paddingTop: 9,
      }}
    >
      {/* track */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 12,
          height: 6,
          borderRadius: 999,
          background:
            t.mode === "dark" ? "rgba(255,255,255,0.18)" : "rgba(26,20,16,0.12)",
        }}
      />
      {/* filled — flat tone, no glow */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 12,
          width: `${pct}%`,
          height: 6,
          borderRadius: 999,
          background: t.mode === "dark" ? "rgba(255,255,255,0.85)" : "#1a1410",
        }}
      />
      {/* thumb — solid disc, no glow */}
      <div
        style={{
          position: "absolute",
          left: `calc(${pct}% - 12px)`,
          top: 3,
          width: 24,
          height: 24,
          borderRadius: "50%",
          background: t.mode === "dark" ? "#fff" : "#1a1410",
          border: t.mode === "dark" ? "none" : "2px solid #1a1410",
          boxShadow: "0 1px 3px rgba(0,0,0,0.18)",
        }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={invisibleRangeStyle}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 36,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 11,
          color: t.fgMute,
        }}
      >
        {ticks.map((n, i) => (
          <span key={i}>{n}</span>
        ))}
      </div>
    </div>
  );
}

// Segmented control: a tinted track holding equal-width options, the active
// one raised as a white pill. Mode, search window and language all use it.
export function segTrackStyle(t: SkyTheme, columns: number): CSSProperties {
  return {
    display: "grid",
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
    gap: 4,
    padding: 4,
    borderRadius: 16,
    background:
      t.mode === "dark" ? "rgba(255,255,255,0.10)" : "rgba(26,20,16,0.06)",
  };
}

export function segButtonStyle(t: SkyTheme, active: boolean): CSSProperties {
  return {
    height: 40,
    padding: "0 6px",
    border: "none",
    borderRadius: 12,
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: 15,
    fontWeight: 600,
    whiteSpace: "nowrap",
    background: active
      ? t.mode === "dark"
        ? "rgba(255,255,255,0.92)"
        : "#fff"
      : "transparent",
    color: active ? "#1a1410" : t.fgDim,
    boxShadow: active ? "0 1px 3px rgba(26,20,16,0.18)" : "none",
  };
}

export function SkyModeSeg({
  value,
  onChange,
  t,
  solarEnabled,
  dynamicTariff,
}: {
  value: BestSlotMode;
  onChange: (value: BestSlotMode) => void;
  t: SkyTheme;
  solarEnabled: boolean;
  dynamicTariff: boolean;
}) {
  const { t: translate } = useI18n();
  const opts = [
    { v: "combined", label: "mode.combined" },
    { v: "solar-only", label: "mode.solar" },
    { v: "price-only", label: "mode.price" },
  ] as const satisfies readonly { v: BestSlotMode; label: MessageKey }[];
  return (
    <div role="group" aria-label={translate("quick.mode")} style={segTrackStyle(t, 3)}>
      {opts.map((o) => {
        const active = value === o.v;
        const label = translate(o.label);
        const selectable = isBestSlotModeSelectable(
          o.v,
          solarEnabled,
          dynamicTariff,
        );
        return (
          <button
            key={o.v}
            type="button"
            disabled={!selectable}
            aria-pressed={active}
            aria-label={
              selectable ? undefined : translate("mode.unavailable", { mode: label })
            }
            onClick={() => selectable && onChange(o.v)}
            style={{
              ...segButtonStyle(t, active),
              cursor: selectable ? "pointer" : "not-allowed",
              opacity: selectable ? 1 : 0.4,
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function SearchWindowSeg({
  value,
  onChange,
  t,
}: {
  value: SearchWindow;
  onChange: (value: SearchWindow) => void;
  t: SkyTheme;
}) {
  const { t: translate } = useI18n();
  const opts: { v: SearchWindow; label: string }[] = [
    ...([3, 6, 12, 24] as const).map((hours) => ({
      v: String(hours) as SearchWindow,
      label: translate("unit.hours", { value: hours }),
    })),
    { v: "eod", label: translate("quick.window.endOfDay") },
  ];
  return (
    <div
      role="group"
      aria-label={translate("quick.searchWindow")}
      style={segTrackStyle(t, opts.length)}
    >
      {opts.map((c) => (
        <button
          key={c.v}
          type="button"
          aria-pressed={c.v === value}
          onClick={() => onChange(c.v)}
          style={segButtonStyle(t, c.v === value)}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

// App bar + icon button (theme-aware)
export function SkyAppBar({
  left,
  right,
  title,
  t,
}: {
  left?: ReactNode;
  right?: ReactNode;
  title?: string;
  t: SkyTheme;
}) {
  return (
    <div
      style={{
        position: "absolute",
        top: "calc(env(safe-area-inset-top, 0px) + 16px)",
        left: 13,
        right: 13,
        height: 44,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 5,
      }}
    >
      <div>{left}</div>
      {title && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: "-0.01em",
            color: t.fgDim,
            pointerEvents: "none",
          }}
        >
          {title}
        </div>
      )}
      <div>{right}</div>
    </div>
  );
}

// Bare icon button: no glass of its own, so the sky reads through and each
// screen keeps a single frosted surface. 44px for a comfortable touch target.
export function SkyIconBtn({
  children,
  onClick,
  label,
  t,
}: {
  children: ReactNode;
  onClick?: () => void;
  label?: string;
  t: SkyTheme;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      style={{
        width: 44,
        height: 44,
        borderRadius: 999,
        background: "none",
        border: "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        color: t.fg,
        padding: 0,
      }}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  right,
  children,
  t,
}: {
  label: string;
  right?: ReactNode;
  children: ReactNode;
  t: SkyTheme;
}) {
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 8,
        }}
      >
        <div
          style={{
            fontSize: 12.5,
            fontWeight: 600,
            color: t.fgMute,
            letterSpacing: "0.12em",
          }}
        >
          {label.toUpperCase()}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

export function Display({ children, t }: { children: ReactNode; t: SkyTheme }) {
  return (
    <div
      style={{
        fontFamily: FONT_SANS,
        fontSize: 16,
        fontWeight: 600,
        color: t.fg,
        whiteSpace: "nowrap",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {children}
    </div>
  );
}

export function SkySwitch({ checked, t }: { checked: boolean; t: SkyTheme }) {
  const onBg = t.fg;
  const offBg =
    t.mode === "dark" ? "rgba(255,255,255,0.18)" : "rgba(26,20,16,0.18)";
  return (
    <div
      style={{
        width: 46,
        height: 28,
        borderRadius: 999,
        flexShrink: 0,
        background: checked ? onBg : offBg,
        position: "relative",
        transition: "background 180ms ease",
        border: `1px solid ${t.glassBd}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 2,
          left: checked ? 20 : 2,
          width: 22,
          height: 22,
          borderRadius: "50%",
          background: "#fff",
          transition: "left 180ms ease",
          boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
        }}
      />
    </div>
  );
}

export function SkyPrimaryButton({
  children,
  onClick,
  t,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  t: SkyTheme;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "100%",
        padding: "16px 22px",
        border: t.mode === "dark" ? "none" : "1.5px solid #1a1410",
        background: t.mode === "dark" ? "#fff" : "#1a1410",
        color: t.mode === "dark" ? "#1a1410" : "#fff8e7",
        borderRadius: 16,
        cursor: disabled ? "default" : "pointer",
        fontFamily: FONT_SANS,
        fontSize: 15,
        fontWeight: 600,
        letterSpacing: "0.01em",
        opacity: disabled ? 0.45 : 1,
        transition: "opacity 180ms ease",
      }}
    >
      {children}
    </button>
  );
}
