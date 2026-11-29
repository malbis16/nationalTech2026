"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Brand";
import { Icon } from "@/components/icons";
import { MODULES } from "@/components/modules";
import { SimulatedBadge, StatusBadge } from "@/components/plots/badges";
import { Badge, Button, PageHeader } from "@/components/ui";
import { fill } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { getManual, MANUAL_MODULES, type ManualModule } from "@/i18n/manual";

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-4 space-y-4 lg:scroll-mt-8">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function Definitions({ items }: { items: [string, string][] }) {
  return (
    <dl className="panel divide-y divide-line">
      {items.map(([term, text]) => (
        <div
          key={term}
          className="grid gap-1 px-5 py-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:gap-6"
        >
          <dt className="font-medium">{term}</dt>
          <dd className="text-muted">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ManualPage() {
  const { locale, t } = useLanguage();
  const manual = getManual(locale, t);
  const moduleInfo = (id: ManualModule) => MODULES.find((m) => m.id === id)!;

  const contents: [string, string][] = [
    ["inicio", manual.start.title],
    ...MANUAL_MODULES.map((id): [string, string] => [
      `m-${id}`,
      t.modules[id].name,
    ]),
    ["senales", manual.signals.title],
    ["problemas", manual.problems.title],
    ["datos", manual.data.title],
    ["glosario", manual.glossary.title],
  ];

  const signals: [ReactNode, string][] = [
    [<StatusBadge key="b" status="enabled" />, manual.signals.enabled],
    [<StatusBadge key="b" status="follow_up" />, manual.signals.followUp],
    [<StatusBadge key="b" status="harvested" />, manual.signals.harvested],
    [
      <Badge key="b" tone="warning" icon="rain">
        {t.weather.rain.alert}
      </Badge>,
      manual.signals.alert,
    ],
    [<SimulatedBadge key="b" />, manual.signals.simulated],
    [
      <Badge key="b" tone="outline" icon="spark">
        {t.assistant.generated}
      </Badge>,
      manual.signals.ai,
    ],
    [
      <span
        key="b"
        aria-hidden="true"
        className="furrows block h-3 w-28 overflow-hidden rounded bg-surface-strong"
      >
        <span className="block h-full w-2/3 bg-growth" />
      </span>,
      manual.signals.meter,
    ],
  ];

  return (
    <div className="space-y-8">
      <Logo className="hidden h-auto w-72 print:block" />
      <PageHeader
        title={manual.title}
        description={manual.lead}
        aside={
          <Button className="print:hidden" onClick={() => window.print()}>
            {manual.print}
          </Button>
        }
      />

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_14rem]">
        <nav
          aria-label={manual.contents}
          className="panel p-4 xl:sticky xl:top-8 xl:order-2 print:hidden"
        >
          <p className="px-3 pb-2 text-sm font-semibold">{manual.contents}</p>
          <ul className="grid grid-cols-2 gap-x-2 text-sm sm:grid-cols-3 xl:grid-cols-1">
            {contents.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="flex min-h-11 items-center rounded-lg px-3 text-muted hover:bg-surface-strong hover:text-foreground xl:min-h-9"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-12">
          <Section id="inicio" title={manual.start.title}>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {manual.start.steps.map(([title, text], i) => (
                <li key={title} className="border-t-2 border-brand pt-3">
                  <span className="text-2xl font-semibold text-brand">
                    {i + 1}
                  </span>
                  <p className="mt-1 font-semibold">{title}</p>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </li>
              ))}
            </ol>
            <p className="max-w-2xl text-muted">{manual.start.intro}</p>
          </Section>

          <div className="space-y-6">
            <h2 className="text-xl font-semibold tracking-tight">
              {manual.modulesTitle}
            </h2>
            {MANUAL_MODULES.map((id) => {
              const { purpose, steps, tips } = manual.modules[id];
              const { href, icon } = moduleInfo(id);
              const { name } = t.modules[id];
              return (
                <section
                  key={id}
                  id={`m-${id}`}
                  aria-labelledby={`t-${id}`}
                  className="panel scroll-mt-4 space-y-6 p-5 sm:p-7 lg:scroll-mt-8"
                >
                  <div className="flex flex-wrap items-start gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand text-on-brand">
                      <Icon name={icon} className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1 basis-60">
                      <h3 id={`t-${id}`} className="text-lg font-semibold">
                        {name}
                      </h3>
                      <p className="mt-1 text-muted">{purpose}</p>
                    </div>
                    <Link
                      href={href}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand underline-offset-4 hover:underline print:hidden"
                    >
                      {fill(manual.open, { name })}
                      <Icon name="arrow" />
                    </Link>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                    <div>
                      <h4 className="mb-3 text-sm font-semibold">
                        {manual.steps}
                      </h4>
                      <ol className="space-y-3">
                        {steps.map((step, i) => (
                          <li key={step} className="flex gap-3">
                            <span
                              aria-hidden="true"
                              className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-strong text-xs font-semibold"
                            >
                              {i + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div className="border-t border-line pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                      <h4 className="mb-3 text-sm font-semibold">
                        {manual.tips}
                      </h4>
                      <ul className="list-disc space-y-2 pl-4 text-sm text-muted">
                        {tips.map((tip) => (
                          <li key={tip}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {id === "plots" && (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold">
                        {manual.fields.title}
                      </h4>
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-md text-sm">
                          <thead>
                            <tr className="border-b border-line text-left">
                              {manual.fields.headers.map((header) => (
                                <th
                                  key={header}
                                  scope="col"
                                  className="py-2 pr-4 font-medium"
                                >
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {manual.fields.rows.map(([field, required, use]) => (
                              <tr
                                key={field}
                                className="border-b border-line align-top last:border-0"
                              >
                                <th
                                  scope="row"
                                  className="py-2 pr-4 text-left font-normal"
                                >
                                  {field}
                                </th>
                                <td className="py-2 pr-4">{required}</td>
                                <td className="py-2 text-muted">{use}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  {id === "priorities" && (
                    <div className="rounded-lg bg-surface-strong p-4">
                      <h4 className="text-sm font-semibold">
                        {manual.example.title}
                      </h4>
                      <p className="mt-1 text-sm">{manual.example.text}</p>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          <Section id="senales" title={manual.signals.title}>
            <p className="text-muted">{manual.signals.intro}</p>
            <ul className="panel divide-y divide-line">
              {signals.map(([signal, text]) => (
                <li
                  key={text}
                  className="grid items-center gap-2 px-5 py-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:gap-6"
                >
                  <span>{signal}</span>
                  <span className="text-muted">{text}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="problemas" title={manual.problems.title}>
            <Definitions items={manual.problems.items} />
          </Section>

          <Section id="datos" title={manual.data.title}>
            <ul className="list-disc space-y-2 pl-5 text-muted">
              {manual.data.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Section>

          <Section id="glosario" title={manual.glossary.title}>
            <Definitions items={manual.glossary.items} />
          </Section>
        </div>
      </div>
    </div>
  );
}
