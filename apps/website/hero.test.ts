import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const websiteRoot = import.meta.dir;
const css = readFileSync(join(websiteRoot, "src/styles/index.css"), "utf8");
// Both landing routes render this one component.
const landing = readFileSync(
  join(websiteRoot, "src/components/LandingPage.astro"),
  "utf8",
);

function heroSky(page: string) {
  const start = page.indexOf("hero-sky");
  const end = page.indexOf("hero-content", start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  return page.slice(start, end);
}

describe("website hero clouds", () => {
  it("defines a looping horizontal drift animation", () => {
    expect(css).toMatch(/@keyframes\s+[\w-]*cloud[\w-]*drift/i);
    expect(css).toMatch(/translateX\(/);
  });

  it("applies staggered drift to each hero cloud layer", () => {
    for (const layer of [".cloud-1", ".cloud-2", ".cloud-3"]) {
      const blockStart = css.indexOf(layer);
      expect(blockStart).toBeGreaterThan(-1);
      const block = css.slice(blockStart, blockStart + 280);
      expect(block).toMatch(/animation:/);
      expect(block).toMatch(/infinite/);
    }
  });

  it("keeps a static cloud composition when the user prefers reduced motion", () => {
    expect(css).toMatch(
      /prefers-reduced-motion:\s*reduce[\s\S]*?\.hero-cloud[\s\S]*?animation:\s*none/,
    );
  });

  it("draws clouds as a continuous SVG silhouette", () => {
    const componentPath = join(
      websiteRoot,
      "src/components/HeroClouds.astro",
    );
    expect(existsSync(componentPath)).toBe(true);
    const clouds = readFileSync(componentPath, "utf8");
    expect(clouds).toContain("<svg");
    expect(clouds).toContain("<path");
    expect(clouds).toContain("M46 96");
    expect(heroSky(landing)).toContain("HeroClouds");
    expect(heroSky(landing)).not.toContain('id="hc1"');
  });
});

describe("website design language", () => {
  it("loads DM Sans as the only typeface, like the PWA", () => {
    const config = readFileSync(join(websiteRoot, "astro.config.mjs"), "utf8");
    expect(config.match(/name: "/g)).toHaveLength(1);
    expect(config).toContain('name: "DM Sans"');
    for (const file of ["src/styles/index.css", "src/styles/legal.css"]) {
      const source = readFileSync(join(websiteRoot, file), "utf8");
      expect(source).not.toMatch(/fraunces|jetbrains|font-style:\s*italic/i);
    }
  });

  it("keeps the phone dock as the one Safari-safe frosted surface", () => {
    expect(css.match(/(?<!-webkit-)backdrop-filter:/g)).toHaveLength(1);
    const start = css.indexOf(".phone-dock {");
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf("}", start));
    expect(block).toContain("-webkit-backdrop-filter:");
    expect(block).toContain("translateZ(0)");
  });
});
