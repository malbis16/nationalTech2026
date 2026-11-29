import { describe, expect, it } from "vitest";
import { todayInBolivia } from "./dates";
import { createDemoScenario } from "./demoScenario";
import { parseDecimal, parseOptionalDecimal } from "./formNumbers";
import { EMPTY_PLOT_FORM, parsePlotForm, plotToForm } from "./plotForm";
import { areaByStatus, removePlot, savePlot } from "./scenario";

const TODAY = "2026-11-29";
const scenario = createDemoScenario(TODAY);
const [norte, centro] = scenario.plots;
const context = {
  id: "p1",
  origin: "user" as const,
  today: TODAY,
  otherPlots: [centro],
};
const valid = plotToForm(norte);

function errorsOf(values: typeof valid) {
  const result = parsePlotForm(values, context);
  return "errors" in result ? result.errors : {};
}

describe("números de formulario", () => {
  it.each([
    ["35", 35],
    ["35,5", 35.5],
    [" -17.16 ", -17.16],
    [".5", 0.5],
  ])("convierte %j", (text, expected) => {
    expect(parseDecimal(text)).toBe(expected);
  });

  it.each(["", "abc", "1.200,5", "1,2,3", "1e3", "Infinity", "12 ha"])(
    "rechaza %j",
    (text) => {
      expect(parseDecimal(text)).toBeNaN();
    },
  );

  it("vacío es dato desconocido, no cero", () => {
    expect(parseOptionalDecimal("  ")).toBeNull();
    expect(parseOptionalDecimal("0")).toBe(0);
  });
});

describe("formulario de parcela", () => {
  it("convierte una parcela a formulario y de vuelta sin perder datos", () => {
    for (const plot of scenario.plots) {
      const result = parsePlotForm(plotToForm(plot), {
        ...context,
        id: plot.id,
        origin: plot.origin,
        otherPlots: [],
      });
      expect(result).toEqual({ plot });
    }
  });

  it("señala todos los campos obligatorios vacíos", () => {
    expect(errorsOf(EMPTY_PLOT_FORM)).toEqual({
      name: "name_required",
      areaHa: "area_invalid",
      latitude: "latitude_invalid",
      longitude: "longitude_invalid",
    });
  });

  it("detecta nombres repetidos sin distinguir mayúsculas ni espacios", () => {
    expect(errorsOf({ ...valid, name: "  PARCELA centro " })).toEqual({
      name: "name_duplicate",
    });
  });

  it("rechaza una fecha de habilitación futura y admite la de hoy", () => {
    expect(errorsOf({ ...valid, enabledSince: "2026-11-30" })).toEqual({
      enabledSince: "date_in_future",
    });
    expect(errorsOf({ ...valid, enabledSince: TODAY })).toEqual({});
  });

  it.each(["follow_up", "harvested"] as const)(
    "descarta la fecha de habilitación al pasar a %s",
    (status) => {
      const result = parsePlotForm({ ...valid, status }, context);
      expect(result).toMatchObject({ plot: { status, enabledSince: null } });
    },
  );
});

describe("operaciones del escenario", () => {
  it("agrega al final y reemplaza conservando la posición", () => {
    const added = savePlot(scenario, { ...norte, id: "nueva" });
    expect(added.plots.map((p) => p.id).at(-1)).toBe("nueva");

    const edited = savePlot(scenario, { ...norte, areaHa: 99 });
    expect(edited.plots).toHaveLength(3);
    expect(edited.plots[0].areaHa).toBe(99);
    expect(scenario.plots[0].areaHa).toBe(35);
  });

  it("elimina solo la parcela indicada", () => {
    expect(removePlot(scenario, norte.id).plots.map((p) => p.id)).toEqual([
      "demo-centro",
      "demo-sur",
    ]);
  });

  it("suma la superficie por estado", () => {
    expect(areaByStatus(scenario.plots)).toEqual({
      follow_up: 40,
      enabled: 55,
      harvested: 0,
    });
  });
});

describe("todayInBolivia", () => {
  it("usa la fecha boliviana aunque en UTC ya sea el día siguiente", () => {
    expect(todayInBolivia(new Date("2026-11-30T03:59:00Z"))).toBe("2026-11-29");
    expect(todayInBolivia(new Date("2026-11-30T04:00:00Z"))).toBe("2026-11-30");
  });
});
