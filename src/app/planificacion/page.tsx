"use client";

import Link from "next/link";
import { PlanView } from "@/components/planning/PlanView";
import { SimulatedBadge } from "@/components/plots/badges";
import { StorageNotices } from "@/components/StorageNotices";
import { Notice, PageHeader } from "@/components/ui";
import { hasSimulatedData } from "@/domain/scenario";
import { useLanguage } from "@/i18n/LanguageProvider";
import { usePlanning } from "@/services/usePlanning";

export default function PlanningPage() {
  const { t } = useLanguage();
  const planning = usePlanning();

  if (!planning) return <p>{t.common.loading}</p>;
  const { scenario, plan, forecasts, ranking } = planning;

  return (
    <section className="space-y-6">
      <PageHeader
        title={t.modules.planning.name}
        description={t.planning.intro}
        aside={
          <>
            {hasSimulatedData(scenario) && <SimulatedBadge label={t.planning.simulatedData} />}
          </>
        }
      />
      <StorageNotices state={planning.state} />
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
