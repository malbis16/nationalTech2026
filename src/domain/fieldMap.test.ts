import { describe, expect, it } from "vitest";
import { createDemoScenario } from "./demoScenario";
import { layoutFieldMap, plotSquare } from "./fieldMap";

const { plots } = createDemoScenario("2026-11-29");
const layout = (list = plots) => layoutFieldMap(list, 360, 300, 48)!;

describe("superficie en el mapa", () => {
  it("el cuadrado mide las hectáreas registradas y está centrado", () => {
    const { areaHa, coordinates } = plots[0];
    const [a, , c] = plotSquare(plots[0]);
    const north = (c[0] - a[0]) * 110.57;
    const east =
      (c[1] - a[1]) * 111.32 * Math.cos((coordinates.latitude * Math.PI) / 180);
    expect(north * east * 100).toBeCloseTo(areaHa, 5);
    expect((a[0] + c[0]) / 2).toBeCloseTo(coordinates.latitude, 8);
    expect((a[1] + c[1]) / 2).toBeCloseTo(coordinates.longitude, 8);
  });
});

describe("croquis de parcelas", () => {
  it("pone el norte arriba y el este a la derecha", () => {
    const [norte, centro, sur] = layout().markers;
    expect(norte.y).toBeLessThan(centro.y);
    expect(centro.y).toBeLessThan(sur.y);
    const east = { ...plots[0], id: "e", coordinates: { latitude: -17.1, longitude: -63.1 } };
    const [west, right] = layout([plots[0], east]).markers;
    expect(right.x).toBeGreaterThan(west.x);
  });

  it("la superficie del símbolo es proporcional a la de la parcela", () => {
    const [norte, centro] = layout().markers;
    expect((norte.side / centro.side) ** 2).toBeCloseTo(35 / 20);
  });

  it("todo queda dentro del margen y la escala coincide con la distancia real", () => {
    const { markers, scaleKm, scalePx } = layout();
    for (const { x, y } of markers) {
      expect(x).toBeGreaterThanOrEqual(48);
      expect(x).toBeLessThanOrEqual(312);
      expect(y).toBeGreaterThanOrEqual(47.9);
      expect(y).toBeLessThanOrEqual(252.1);
    }
    // 0,11475° de latitud son unos 12,7 km.
    const km = ((markers[2].y - markers[0].y) / scalePx) * scaleKm;
    expect(km).toBeCloseTo(12.69, 1);
    expect(scalePx).toBeLessThanOrEqual(90);
  });

  it.each([
    ["una sola parcela", plots.slice(0, 1)],
    ["misma ubicación", [plots[0], { ...plots[0], id: "x" }]],
  ])("%s: se centra sin dividir entre cero", (_, list) => {
    const { markers, scalePx } = layout(list);
    expect(markers[0]).toMatchObject({ x: 180, y: 150 });
    expect(Number.isFinite(scalePx)).toBe(true);
  });

  it("sin parcelas no hay croquis", () => {
    expect(layoutFieldMap([], 360, 300, 48)).toBeNull();
  });
});
