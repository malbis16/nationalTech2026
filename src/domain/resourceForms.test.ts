import { describe, expect, it } from "vitest";
import { createDemoScenario } from "./demoScenario";
import { hasAmbiguousThousands } from "./formNumbers";
import { parsePlotForm, plotToForm } from "./plotForm";
import {
  EMPTY_MACHINE_FORM,
  logisticsToForm,
  machineToForm,
  parseLogisticsForm,
  parseMachineForm,
} from "./resourceForms";
import {
  createEmptyScenario,
  harvestCapacity,
  isEmptyScenario,
  removeMachine,
  saveLogistics,
  saveMachine,
  savePlot,
} from "./scenario";

const demo = createDemoScenario("2026-11-29");
const [machineA, machineB] = demo.machines;
const context = {
  id: machineA.id,
  origin: machineA.origin,
  otherMachines: [machineB],
};

describe("separador de miles ambiguo", () => {
  it.each(["1.200", "1,200", "12.500", "1.200.000"])("detecta %j", (text) => {
    expect(hasAmbiguousThousands(text)).toBe(true);
  });

  it.each(["1200", "12,5", "1.25", "0.125", "1200.500", ""])(
    "no marca %j",
    (text) => {
      expect(hasAmbiguousThousands(text)).toBe(false);
    },
  );

  it("se rechaza en superficie y rendimiento, pero no en coordenadas", () => {
    const [plot] = demo.plots;
    const result = parsePlotForm(
      {
        ...plotToForm(plot),
        areaHa: "1.200",
        estimatedYieldTPerHa: "1,200",
        longitude: "-63.244",
      },
      { id: "x", origin: "user", today: "2026-11-29", otherPlots: [] },
    );
    expect(result).toEqual({
      errors: {
        areaHa: "number_ambiguous",
        estimatedYieldTPerHa: "number_ambiguous",
      },
    });
  });
});

describe("formulario de cosechadora", () => {
  it("convierte a formulario y de vuelta sin perder datos", () => {
    expect(parseMachineForm(machineToForm(machineA), context)).toEqual({
      machine: machineA,
    });
  });

  it("señala los campos obligatorios vacíos", () => {
    expect(parseMachineForm(EMPTY_MACHINE_FORM, context)).toEqual({
      errors: { name: "name_required", capacityHaPerDay: "capacity_invalid" },
    });
  });

  it.each([
    ["0", "capacity_invalid"],
    ["-5", "capacity_invalid"],
    ["1.200", "number_ambiguous"],
  ])("rechaza la capacidad %j", (capacityHaPerDay, code) => {
    expect(
      parseMachineForm({ ...machineToForm(machineA), capacityHaPerDay }, context),
    ).toEqual({ errors: { capacityHaPerDay: code } });
  });

  it("rechaza nombres repetidos", () => {
    expect(
      parseMachineForm(
        { ...machineToForm(machineA), name: " cosechadora b " },
        context,
      ),
    ).toEqual({ errors: { name: "name_duplicate" } });
  });
});

describe("formulario de transporte y recepción", () => {
  it("convierte a formulario y de vuelta sin perder datos", () => {
    expect(
      parseLogisticsForm(logisticsToForm(demo.logistics), "simulated"),
    ).toEqual({ logistics: demo.logistics });
  });

  it("vacío es no declarado y 0 es sin capacidad", () => {
    expect(
      parseLogisticsForm(
        { transportTPerDay: "", millReceptionTPerDay: "0" },
        "user",
      ),
    ).toEqual({
      logistics: {
        transportTPerDay: null,
        millReceptionTPerDay: 0,
        origin: "user",
      },
    });
  });

  it("señala cada valor inválido", () => {
    expect(
      parseLogisticsForm(
        { transportTPerDay: "1.200", millReceptionTPerDay: "-1" },
        "user",
      ),
    ).toEqual({
      errors: {
        transportTPerDay: "number_ambiguous",
        millReceptionTPerDay: "daily_tonnes_invalid",
      },
    });
  });
});

describe("capacidad de cosecha", () => {
  it("reproduce el documento: 30 ha/jornada, 55 ha habilitadas, déficit 25", () => {
    expect(harvestCapacity(demo)).toEqual({
      availableHaPerDay: 30,
      enabledHa: 55,
      deficitHa: 25,
    });
  });

  it.each(["maintenance", "unavailable"] as const)(
    "no cuenta un equipo en estado %s",
    (status) => {
      const changed = saveMachine(demo, { ...machineA, status });
      expect(harvestCapacity(changed)).toMatchObject({
        availableHaPerDay: 12,
        deficitHa: 43,
      });
    },
  );

  it("el déficit nunca es negativo y no cuenta parcelas no habilitadas", () => {
    const [norte, centro] = demo.plots;
    const onlySur = [norte, centro].reduce(
      (s, plot) =>
        savePlot(s, { ...plot, status: "harvested", enabledSince: null }),
      demo,
    );
    expect(harvestCapacity(onlySur)).toMatchObject({
      enabledHa: 0,
      deficitHa: 0,
    });
  });

  it("sin equipos, el déficit es toda la superficie habilitada", () => {
    const none = removeMachine(
      removeMachine(demo, machineA.id),
      machineB.id,
    );
    expect(harvestCapacity(none)).toMatchObject({
      availableHaPerDay: 0,
      deficitHa: 55,
    });
  });
});

it("declarar solo transporte deja de ser un escenario vacío", () => {
  const empty = createEmptyScenario();
  expect(isEmptyScenario(empty)).toBe(true);
  expect(
    isEmptyScenario(
      saveLogistics(empty, { ...empty.logistics, transportTPerDay: 0 }),
    ),
  ).toBe(false);
});
