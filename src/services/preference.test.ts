import { describe, expect, it } from "vitest";
import { createPreference } from "./preference";
import { THEME_SCRIPT, themePreference } from "./theme";

const options = {
  key: "k",
  values: ["light", "dark"] as const,
  fallback: "light" as const,
};

function withStored(value: string | null) {
  return createPreference({
    ...options,
    getStorage: () => ({ getItem: () => value, setItem: () => {} }),
  });
}

describe("preferencias", () => {
  it.each([
    [null, "light"],
    ["dark", "dark"],
    ["rosa", "light"],
  ])("guardado %j → %s", (stored, expected) => {
    expect(withStored(stored).get()).toBe(expected);
  });

  it("funciona en memoria si el almacenamiento está bloqueado", () => {
    const preference = createPreference({
      ...options,
      getStorage: () => {
        throw new Error("bloqueado");
      },
    });
    preference.set("dark");
    expect(preference.get()).toBe("dark");
  });
});

describe("tema", () => {
  it("es claro por defecto", () => {
    expect(themePreference.getServer()).toBe("light");
  });

  it.each([
    ["dark", { theme: "dark" }],
    ["light", {}],
    [null, {}],
  ])("el script inicial con %j deja %j", (stored, expected) => {
    const dataset = {};
    new Function("localStorage", "document", THEME_SCRIPT)(
      { getItem: () => stored },
      { documentElement: { dataset } },
    );
    expect(dataset).toEqual(expected);
  });
});
