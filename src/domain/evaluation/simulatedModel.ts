import type { CallModel } from "../assistant/run";
import type { Analysis } from "../assistant/response";

interface SentData {
  plots: { id: string; canSchedule: boolean }[];
  machines: { id: string; canUse: boolean }[];
  conflicts: { type: string }[];
  capacityForOneWorkday: { status: Analysis["capacity"] };
}

/** Respuesta FICTICIA y coherente, para probar el procedimiento sin gastar cuota. */
export function simulateAnalysis(user: string): Analysis {
  const data = JSON.parse(
    user.match(/<datos>\n([\s\S]*?)\n<\/datos>/)?.[1] ?? "{}",
  ) as SentData;
  return {
    inScope: true,
    answer: user.includes("<pregunta>") ? "No, según los datos." : null,
    summary: "Texto simulado.",
    priorities: data.plots
      .filter((p) => p.canSchedule)
      .map((p) => ({ plotId: p.id, explanation: `[${p.id}] según la lluvia.` })),
    conflicts: [...new Set(data.conflicts.map((c) => c.type))].map((type) => ({
      type,
      explanation: "Texto simulado.",
    })),
    alternatives: [],
    uncertainties: ["Pronóstico simulado."],
    plotAssessments: data.plots.map((p) => ({
      plotId: p.id,
      canSchedule: p.canSchedule,
    })),
    machineAssessments: data.machines.map((m) => ({
      machineId: m.id,
      canUse: m.canUse,
    })),
    capacity: data.capacityForOneWorkday.status,
  };
}

export const callSimulatedModel: CallModel = async ({ user }) => ({
  text: JSON.stringify(simulateAnalysis(user)),
  model: "simulado",
  tokens: 0,
});
