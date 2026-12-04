import { useSyncExternalStore } from "react";
import { useMounted } from "./use-sky-hour";

// One width breakpoint, nothing device-specific. Unfolding a foldable (book
// style like the Galaxy Z Fold, or passport style like the iPhone Duo) fires
// an ordinary resize, and a width check is the only signal every browser
// gives us. Tablets and desktop windows land here too.
export const WIDE_MIN_WIDTH = 700;

// Passport folds open into a landscape canvas about 626px tall, and their
// outer screen is short as well, so height decides density on its own:
// width picks one column or two, height picks how tightly they are packed.
export const COMPACT_MAX_HEIGHT = 720;

// Half the gap between the two wide columns. The columns meet at the
// horizontal centre, where a book or passport fold puts its hinge, so no
// control may sit within this distance of it.
export const HINGE_GUTTER = 24;

// Wide layouts: the detail column (home details, settings editors) never
// exceeds 460px, and the two columns meet at the horizontal centre with a
// 2×HINGE_GUTTER gap. CSS lengths, for `width` and the hero column's `right`.
export const WIDE_DETAIL_WIDTH = `min(calc(50% - ${HINGE_GUTTER}px), 460px)`;
export const WIDE_MAIN_RIGHT = `calc(${WIDE_DETAIL_WIDTH} + ${HINGE_GUTTER * 2}px)`;

export interface Layout {
  /** Two columns: the hero on the left, details on the right. */
  wide: boolean;
  /** Tighter hero for short viewports. */
  compact: boolean;
}

export const NARROW_LAYOUT: Layout = { wide: false, compact: false };

// Pure decision. Until mounted the layout matches SSR (a single tall column),
// so the first client render hydrates cleanly even on an unfolded device.
export function pickLayout(opts: {
  mounted: boolean;
  wideMatches: boolean;
  compactMatches: boolean;
}): Layout {
  if (!opts.mounted) return NARROW_LAYOUT;
  return { wide: opts.wideMatches, compact: opts.compactMatches };
}

export function createMediaQueryStore(query: string) {
  const list = () =>
    typeof window === "undefined" || typeof window.matchMedia !== "function"
      ? null
      : window.matchMedia(query);

  return {
    getSnapshot: () => list()?.matches ?? false,
    getServerSnapshot: () => false,
    subscribe: (listener: () => void) => {
      const mql = list();
      if (!mql) return () => {};
      mql.addEventListener("change", listener);
      return () => mql.removeEventListener("change", listener);
    },
  };
}

const wideStore = createMediaQueryStore(`(min-width: ${WIDE_MIN_WIDTH}px)`);
const compactStore = createMediaQueryStore(
  `(max-height: ${COMPACT_MAX_HEIGHT - 0.02}px)`,
);

// Gates on the same mounted store as `useSkyHour` and `useLocale`, so the
// layout never diverges between SSR and the first client render.
export function useLayout(): Layout {
  const mounted = useMounted();
  const wideMatches = useSyncExternalStore(
    wideStore.subscribe,
    wideStore.getSnapshot,
    wideStore.getServerSnapshot,
  );
  const compactMatches = useSyncExternalStore(
    compactStore.subscribe,
    compactStore.getSnapshot,
    compactStore.getServerSnapshot,
  );
  return pickLayout({ mounted, wideMatches, compactMatches });
}
