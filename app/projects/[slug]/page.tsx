import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import {
  CaseApproach,
  CaseChallenge,
  CaseExperience,
  CaseHero,
  CaseInfo,
  CaseNext,
  CaseOverview,
  CaseResult,
  CaseSolution,
  CaseSystem,
  CaseTechnology,
  CaseTestimonial,
} from "@/components/case/CaseSections";
import { RelatedLinks } from "@/components/RelatedLinks";
import { Crumbs } from "@/components/ui";
import { CASE_TEMPLATE, type CaseView } from "@/lib/cases";
import { LANDINGS } from "@/lib/landings";
import { getCasePage, projectSlugs } from "@/lib/projects";
import { pageMeta } from "@/lib/site";

/** Контент редагується в адмінці й зберігається в базі: зміни з’являються на сайті протягом 5 хвилин без нового деплою. */
export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await projectSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCasePage(slug);
  if (!page) return {};
  const { c } = page;
  const media = c.hero.media;
  return {
    ...pageMeta({
      title: `Кейс ${c.name}`,
      description: c.description,
      path: `/projects/${slug}`,
      ...(media.type === "image" ? { image: media.src, imageAlt: media.alt } : {}),
    }),
    ...(slug === CASE_TEMPLATE.slug ? { robots: { index: false, follow: false } } : {}),
  };
}

/**
 * Порядок секцій кейсу. Порожні секції не рендеряться, а номери (01), (02)…
 * рахуються лише для тих, що лишилися, тож прибрана секція не залишає дірки в нумерації.
 */
function sections(c: CaseView): ((n: string) => ReactNode)[] {
  const list: (((n: string) => ReactNode) | false | undefined)[] = [
    (n) => <CaseOverview key="ov" n={n} data={c.overview} />,
    c.challenge && ((n) => <CaseChallenge key="ch" n={n} data={c.challenge!} />),
    c.approach && ((n) => <CaseApproach key="ap" n={n} data={c.approach!} />),
    c.solution && ((n) => <CaseSolution key="so" n={n} data={c.solution!} />),
    c.system && ((n) => <CaseSystem key="sy" n={n} data={c.system!} />),
    c.experience && ((n) => <CaseExperience key="xp" n={n} data={c.experience!} />),
    c.technology && ((n) => <CaseTechnology key="tc" n={n} data={c.technology!} />),
    c.result && ((n) => <CaseResult key="rs" n={n} data={c.result!} />),
  ];
  return list.filter((s): s is (n: string) => ReactNode => Boolean(s));
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const page = await getCasePage(slug);
  if (!page) notFound();
  const { c, index, next } = page;

  const body = sections(c);
  /** Сторінки послуг, де цей кейс показаний як приклад: з кейсу ведемо на них. */
  const services = LANDINGS.filter((l) => l.data.workSlugs.includes(slug)).map((l) => ({
    href: `/services/${l.slug}`,
    label: l.linkLabel,
  }));
  const num = (i: number) => String(i).padStart(2, "0");

  return (
    <>
      <div className="cs-crumbs"><Crumbs items={[{ label: "Головна", href: "/" }, { label: "Проєкти", href: "/projects" }, { label: c.name }]} /></div>
      <CaseHero c={c} index={index} />
      {body.map((render, i) => render(num(i + 1)))}
      {c.testimonial && <CaseTestimonial data={c.testimonial} />}
      <CaseInfo n={num(body.length + 1)} c={c} />
      <RelatedLinks links={services} label="Розробляємо такі проєкти" />
      {next && <CaseNext p={next} />}
    </>
  );
}
