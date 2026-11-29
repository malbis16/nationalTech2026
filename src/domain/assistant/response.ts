import { z } from "zod";

/**
 * Forma exigida a la IA. Además de texto, debe declarar afirmaciones comprobables
 * (assessments, capacity) que se contrastan con las reglas.
 */
const text = (max: number) => z.string().trim().min(1).max(max);

export const CHANGE_TYPES = [
  "plot_order",
  "skip_dates",
  "machine_unavailable",
  "transport_t_per_day",
  "reception_t_per_day",
] as const;

/** Cambios que la IA puede proponer. No existe ninguno para habilitar parcelas ni equipos. */
export const changeSchema = z.object({
  type: z.enum(CHANGE_TYPES),
  plotIds: z.array(z.string()).nullable(),
  dates: z.array(z.string()).nullable(),
  machineId: z.string().nullable(),
  tonnesPerDay: z.number().nullable(),
});

export const analysisSchema = z.object({
  inScope: z.boolean(),
  answer: text(1200).nullable(),
  summary: text(1200),
  priorities: z
    .array(z.object({ plotId: z.string(), explanation: text(600) }))
    .max(30),
  conflicts: z
    .array(z.object({ type: z.string(), explanation: text(600) }))
    .max(20),
  alternatives: z
    .array(
      z.object({
        title: text(120),
        rationale: text(600),
        changes: z.array(changeSchema).min(1).max(5),
      }),
    )
    .max(3),
  uncertainties: z.array(text(400)).max(10),
  plotAssessments: z
    .array(z.object({ plotId: z.string(), canSchedule: z.boolean() }))
    .max(30),
  machineAssessments: z
    .array(z.object({ machineId: z.string(), canUse: z.boolean() }))
    .max(20),
  capacity: z.object({
    machinery: z.enum(["sufficient", "insufficient", "unknown"]),
    transport: z.enum(["sufficient", "insufficient", "unknown"]),
    reception: z.enum(["sufficient", "insufficient", "unknown"]),
  }),
});

export type Change = z.infer<typeof changeSchema>;
export type Analysis = z.infer<typeof analysisSchema>;

/** Esquema para la API, sin límites de tamaño: esos los comprueba Zod. */
export function analysisJsonSchema(): object {
  const strip = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(strip);
    if (node === null || typeof node !== "object") return node;
    return Object.fromEntries(
      Object.entries(node)
        .filter(
          ([key]) =>
            ![
              "$schema",
              "minLength",
              "maxLength",
              "minItems",
              "maxItems",
            ].includes(key),
        )
        .map(([key, value]) => [key, strip(value)]),
    );
  };
  return strip(z.toJSONSchema(analysisSchema)) as object;
}
