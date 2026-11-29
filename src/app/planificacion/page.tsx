"use client";

import Link from "next/link";
import { PlanView } from "@/components/planning/PlanView";
import { SimulatedBadge } from "@/components/plots/badges";
import { StorageNotices } from "@/components/StorageNotices";
import { Notice } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageProvider";
import { usePlanning } from "@/services/usePlanning";

export default function PlanningPage() {
  const { t } = useLanguage();
  const planning = usePlanning();

  if (!planning) return <p>{t.common.loading}</p>;
  const { scenario, plan, forecasts, ranking } = planning;
  const hasSimulated = [
    ...scenario.plots,
    ...scenario.machines,
    scenario.logistics,
  ].some((item) => item.origin === "simulated");

  return (
    <section aria-labelledby="planning-title" className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="planning-title" className="mr-auto text-lg font-semibold">
          {t.modules.planning.name}
        </h2>
        {hasSimulated && <SimulatedBadge label={t.planning.simulatedData} />}
      </div>
      <StorageNotices state={planning.state} />
      <p className="text-sm text-muted">{t.planning.intro}</p>
      {planning.weatherLoading && (
        <p className="text-sm text-muted">{t.planning.weatherLoading}</p>
      )}
      {planning.weatherStale && <Notice>{t.weather.stale}</Notice>}

      {ranking.ranked.length === 0 ? (
        <p className="text-muted">
          {t.planning.noEnabled}{" "}
          <Link href="/parcelas" className="text-brand underline">
            {t.modules.plots.name}
          </Link>
        </p>
      ) : (
        <PlanView plan={plan} scenario={scenario} forecasts={forecasts} />
      )}
    </section>
  );
}
