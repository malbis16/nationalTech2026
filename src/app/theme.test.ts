import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./globals.css", import.meta.url), "utf8");

function tokens(selector: string): Record<string, string> {
  const block = css.split(`${selector} {`)[1].split("}")[0];
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]),
  );
}

const light = tokens(":root");
const dark = { ...light, ...tokens('[data-theme="dark"]') };

/** Contraste según WCAG 2. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, blue] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * blue;
  };
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

const TEXT: [string, string][] = [
  ["foreground", "background"],
  ["foreground", "surface"],
  ["foreground", "surface-strong"],
  ["foreground", "warning-surface"],
  ["muted", "background"],
  ["muted", "surface"],
  ["on-brand", "brand"],
  ["on-brand", "brand-hover"],
  ["brand", "background"],
  ["brand", "surface"],
  ["on-accent", "accent"],
  ["danger", "background"],
  ["danger", "surface"],
  ["on-danger", "danger"],
  ["header-foreground", "header"],
  ["header-muted", "header"],
  ["header-foreground", "header-hover"],
  ["on-header-active", "header-muted"],
  ["header-strong", "header"],
  ["header-strong", "header-hover"],
  ["header-muted", "header-hover"],
  ["header", "header-foreground"],
  ["foreground", "field"],
  ["muted", "field"],
  ["muted", "warning-surface"],
];

/** Bordes de campos y foco: basta 3:1. */
const CONTROLS: [string, string][] = [
  ["control", "background"],
  ["control", "surface"],
  ["focus", "background"],
  ["focus", "surface"],
  ["growth", "surface"],
  ["growth", "surface-strong"],
  ["growth", "field"],
  ["water", "surface"],
  ["water", "surface-strong"],
  ["warning", "background"],
  ["header", "brand-mark"],
  ["header-foreground", "header"],
];

describe.each([
  ["claro", light],
  ["oscuro", dark],
])("contraste en modo %s", (_, theme) => {
  it.each(TEXT)("texto %s sobre %s: al menos 4,5", (fg, bg) => {
    expect(contrast(theme[fg], theme[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(CONTROLS)("control %s sobre %s: al menos 3", (fg, bg) => {
    expect(contrast(theme[fg], theme[bg])).toBeGreaterThanOrEqual(3);
  });
});

it("usa los seis colores de la paleta oficial", () => {
  const used = new Set([...Object.values(light), ...Object.values(dark)]);
  for (const color of [
    "#0b0f0d",
    "#1f2a1f",
    "#3e5a3f",
    "#8ca98c",
    "#d9c7a3",
    "#b08d57",
  ]) {
    expect(used).toContain(color);
  }
});
