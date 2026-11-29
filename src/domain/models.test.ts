import { describe, expect, it } from "vitest";
import { addDays } from "./dates";
import { createDemoForecast, createDemoScenario } from "./demoScenario";
import {
  forecastSchema,
  machineSchema,
  plotSchema,
  scenarioSchema,
} from "./models";

const TODAY = "2026-11-29";
const scenario = createDemoScenario(TODAY);
const forecast = createDemoForecast(TODAY);
const [plot] = scenario.plots;
const [machine] = scenario.machines;

function errorCodes(
  schema: typeof plotSchema | typeof machineSchema | typeof scenarioSchema,
  value: unknown,
) {
  const result = schema.safeParse(value);
  return result.success ? [] : result.error.issues.map((i) => i.message);
}

describe("parcela", () => {
  it.each([0, -5, NaN, Infinity, "35", undefined])(
    "rechaza la superficie %s",
    (areaHa) => {
      expect(errorCodes(plotSchema, { ...plot, areaHa })).toEqual([
        "area_invalid",
      ]);
    },
  );

  it("rechaza un nombre vacío o de solo espacios", () => {
    expect(errorCodes(plotSchema, { ...plot, name: "   " })).toEqual([
      "name_required",
    ]);
  });

  it.each([
    [{ latitude: -91, longitude: 0 }, "latitude_invalid"],
    [{ latitude: 0, longitude: 181 }, "longitude_invalid"],
  ])("rechaza coordenadas fuera de rango", (coordinates, code) => {
    expect(errorCodes(plotSchema, { ...plot, coordinates })).toEqual([code]);
  });

  it("rechaza un estado desconocido", () => {
    expect(errorCodes(plotSchema, { ...plot, status: "lista" })).toEqual([
      "status_invalid",
    ]);
  });

  it("no admite fecha de lista en una parcela que no está lista", () => {
    expect(
      errorCodes(plotSchema, { ...plot, status: "near_harvest" }),
    ).toEqual(["ready_since_requires_ready"]);
  });

  it("admite una parcela lista sin fecha conocida", () => {
    expect(errorCodes(plotSchema, { ...plot, readySince: null })).toEqual([]);
  });

  it("rechaza una fecha inexistente", () => {
    expect(
      errorCodes(plotSchema, { ...plot, readySince: "2026-02-30" }),
    ).toEqual(["date_invalid"]);
  });
});

describe("maquinaria", () => {
  it.each([0, -1, NaN, null])("rechaza la capacidad %s", (capacityHaPerDay) => {
    expect(
      errorCodes(machineSchema, { ...machine, capacityHaPerDay }),
    ).toEqual(["capacity_invalid"]);
  });
});

describe("escenario", () => {
  it("rechaza identificadores repetidos", () => {
    expect(
      errorCodes(scenarioSchema, { ...scenario, plots: [plot, plot] }),
    ).toEqual(["duplicate_ids"]);
  });

  it("rechaza una versión que no reconoce", () => {
    expect(errorCodes(scenarioSchema, { ...scenario, version: 2 })).toEqual([
      "version_unsupported",
    ]);
  });

  it("el escenario vacío es válido", () => {
    expect(
      errorCodes(scenarioSchema, { version: 1, plots: [], machines: [] }),
    ).toEqual([]);
  });
});

describe("pronóstico", () => {
  it("conserva como null los datos faltantes", () => {
    const day = { ...forecast.days[0], precipitationMm: null };
    const parsed = forecastSchema.parse({ ...forecast, days: [day] });
    expect(parsed.days[0].precipitationMm).toBeNull();
  });

  it.each([
    { precipitationProbabilityPct: 101 },
    { precipitationMm: -1 },
    { windSpeedMaxKmh: -1 },
  ])("rechaza valores imposibles: %o", (change) => {
    const day = { ...forecast.days[0], ...change };
    expect(forecastSchema.safeParse({ ...forecast, days: [day] }).success).toBe(
      false,
    );
  });

  it("rechaza días desordenados o repetidos", () => {
    const [first, second] = forecast.days;
    for (const days of [
      [second, first],
      [first, first],
    ]) {
      expect(forecastSchema.safeParse({ ...forecast, days }).success).toBe(
        false,
      );
    }
  });
});

describe("escenario de demostración", () => {
  it("cumple los esquemas", () => {
    expect(scenarioSchema.parse(scenario)).toEqual(scenario);
    expect(forecastSchema.parse(forecast)).toEqual(forecast);
  });

  it("marca todos sus datos como simulados", () => {
    expect(forecast.source).toBe("simulated");
    for (const item of [...scenario.plots, ...scenario.machines]) {
      expect(item.origin).toBe("simulated");
    }
  });

  it("reproduce las cifras del documento: 55 ha listas y 30 ha por jornada", () => {
    const readyHa = scenario.plots
      .filter((p) => p.status === "ready")
      .reduce((sum, p) => sum + p.areaHa, 0);
    const capacity = scenario.machines
      .filter((m) => m.status === "available")
      .reduce((sum, m) => sum + m.capacityHaPerDay, 0);
    expect(readyHa).toBe(55);
    expect(capacity).toBe(30);
  });
});

describe("addDays", () => {
  it.each([
    ["2026-12-31", 1, "2027-01-01"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2026-03-01", -1, "2026-02-28"],
  ])("%s + %i = %s", (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });
});
