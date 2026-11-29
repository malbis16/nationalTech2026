import { expect, it } from "vitest";
import { parseDecimal } from "@/domain/formNumbers";
import { formatNumber } from "./format";

it.each(["es", "en"] as const)(
  "un número mostrado en %s se puede volver a escribir en un formulario",
  (locale) => {
    for (const value of [0, 12.5, 1200, 12345.67]) {
      expect(parseDecimal(formatNumber(value, locale))).toBe(value);
    }
  },
);
