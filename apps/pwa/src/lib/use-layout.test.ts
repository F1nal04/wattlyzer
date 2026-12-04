import { describe, expect, it } from "bun:test";
import {
  NARROW_LAYOUT,
  createMediaQueryStore,
  pickLayout,
} from "@/lib/use-layout";

describe("pickLayout", () => {
  it("stays a single tall column until mounted (hydration safety)", () => {
    expect(
      pickLayout({ mounted: false, wideMatches: true, compactMatches: true }),
    ).toEqual(NARROW_LAYOUT);
  });

  it("follows the width and height queries once mounted", () => {
    expect(
      pickLayout({ mounted: true, wideMatches: true, compactMatches: false }),
    ).toEqual({ wide: true, compact: false });
    // Passport fold, open: wide and short
    expect(
      pickLayout({ mounted: true, wideMatches: true, compactMatches: true }),
    ).toEqual({ wide: true, compact: true });
    // Passport fold, closed: narrow and short
    expect(
      pickLayout({ mounted: true, wideMatches: false, compactMatches: true }),
    ).toEqual({ wide: false, compact: true });
  });
});

describe("createMediaQueryStore", () => {
  it("reports no match without a window (SSR, bun test)", () => {
    const store = createMediaQueryStore("(min-width: 700px)");
    expect(store.getServerSnapshot()).toBe(false);
    expect(store.getSnapshot()).toBe(false);
    const unsubscribe = store.subscribe(() => {});
    expect(typeof unsubscribe).toBe("function");
    unsubscribe();
  });
});
