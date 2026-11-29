import { describe, expect, it } from "vitest";
import { dictionaries, LOCALES } from ".";
import { getManual, MANUAL_MODULES } from "./manual";

const shape = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(shape)
    : value && typeof value === "object"
      ? Object.fromEntries(
          Object.entries(value).map(([key, v]) => [key, shape(v)]),
        )
      : typeof value;

const manuals = LOCALES.map((locale) =>
  getManual(locale, dictionaries[locale]),
);

describe("manual de usuario", () => {
  it("tiene los mismos pasos y apartados en todos los idiomas", () => {
    for (const manual of manuals) expect(shape(manual)).toEqual(shape(manuals[0]));
  });

  it("explica todas las secciones de la aplicación", () => {
    expect([...MANUAL_MODULES].sort()).toEqual(
      Object.keys(dictionaries.es.modules).sort(),
    );
  });

  it("no deja textos vacíos ni valores sin reemplazar", () => {
    for (const manual of manuals) {
      const text = JSON.stringify(manual);
      expect(text).not.toMatch(/undefined|NaN|""/);
    }
  });
});
