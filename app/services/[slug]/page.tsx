import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Illustration } from "@/components/Illustration";
import { RequestButton } from "@/components/RequestButton";
import {
  Lines,
  PricingCards,
  ProjectImage,
  SectionCta,
  SectionFaq,
  SectionHead,
  SectionProcess,
} from "@/components/sections";
import { Arrow, Crumbs, Dots, Label, Ln, Star, TextLink } from "@/components/ui";
import { SERVICES, type Project, type Service } from "@/lib/content";
import { getProjects } from "@/lib/projects";
import {
  getServicePageData,
  type ServicePageData,
  type ServiceSectionKey,
} from "@/lib/service-pages";
import { childLandings, findLanding, landingTrail, LANDINGS } from "@/lib/landings";
import { jsonLdScript, servicePageJsonLd } from "@/lib/schema";
import type { IllustrationName } from "@/lib/illustrations";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return [...SERVICES, ...LANDINGS].map((s) => ({ slug: s.slug }));
}

const serviceTitle = (s: Service) => s.seoTitle ?? s.name.replace(/\s+/g, " ");
const serviceDescription = (s: Service) => s.seoDescription ?? `${s.lead} ${s.rest}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  if (s) return pageMeta({ title: serviceTitle(s), description: serviceDescription(s), path: `/services/${s.slug}` });
  const landing = findLanding(slug);
  if (landing) return pageMeta({ title: landing.seoTitle, description: landing.seoDescription, path: `/services/${landing.slug}` });
  return {};
}

type Crumb = { label: string; href?: string };

/** Заголовок послуги: частина після « & » іде другим рядком із маленьким амперсандом. */
function serviceHeading(s: Service) {
  const parts = s.name.split(" & ");
  return (
    <>
      <Ln className="bd-hero__t pre-line">{parts[0]}</Ln>
      {parts[1] && (
        <Ln className="bd-hero__t ind2">
          <small>&</small> {parts[1]}
        </Ln>
      )}
    </>
  );
}

function Hero({
  cap,
  heading,
  crumbs,
  side,
  sideRest,
  action,
  form,
  compact,
}: {
  cap: string;
  heading: ReactNode;
  crumbs: Crumb[];
  side: string;
  sideRest: string;
  action: string;
  form: IllustrationName;
  compact?: boolean;
}) {
  return (
    <section className="sec g4 bd-hero" data-hero>
      <Illustration
        name={form}
        className="fx bd-hero__il"
        density={1.4}
        brightness={0.72}
      />
      <Star className="star--a" style={{ left: "128rem", top: "12rem" }} />
      <Star className="star--b" style={{ left: "37rem", top: "24rem" }} />
      <Star className="star--c" style={{ left: "128rem", top: "78rem" }} />
      <Label className="bd-hero__cap">{`[ ${cap} ]`}</Label>
      <div className="bd-hero__side">
        <p className="body18" data-r>
          {side} <span className="dim">{sideRest}</span>
        </p>
        <div data-r>
          <RequestButton>{action}</RequestButton>
        </div>
      </div>
      <h1 className={`${compact ? "d100" : "d120"} bd-hero__h`} data-lines>
        {heading}
      </h1>
      <div className="bd-hero__crumbs" data-r>
        <Crumbs items={crumbs} />
      </div>
    </section>
  );
}

/** Перелінковка на вужчі сторінки: тип продукту або ніша. */
function RelatedLinks({ links }: { links: { href: string; label: string }[] }) {
  if (!links.length) return null;
  return (
    <section className="sec g2 rl">
      <div className="wrap rl__g">
        <Label className="rl__l">Також розробляємо</Label>
        <ul className="rl__list">
          {links.map((l) => (
            <li key={l.href} data-r>
              <TextLink href={l.href}>{l.label}</TextLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FullServicePage({
  hero,
  data,
  projects,
  related,
  jsonLd,
}: {
  hero: Omit<Parameters<typeof Hero>[0], "side" | "sideRest" | "action" | "form">;
  data: ServicePageData;
  projects: Project[];
  related: { href: string; label: string }[];
  jsonLd: unknown;
}) {
  const work = data.workSlugs
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter((project): project is Project =>
      Boolean(project),
    );
  const sections: Record<ServiceSectionKey, () => ReactNode> = {
    why: () => (
      <section className="sec g4 bw">
        <div className="wrap">
          <SectionHead
            left={data.whyLeft}
            right={data.whyRight}
            className="sh--c"
            lines={data.whyTitle.map((t, i) => ({
              t,
              dim: i === 1,
              cls: i === 0 ? "sh__i1" : undefined,
            }))}
          />
          <div className="bw__g">
            {data.why.map((c, i) => (
              <article className="bw__c" key={c.a} data-r>
                <div className="stat__top">
                  <span className="idx">[ {String.fromCharCode(65 + i)} ]</span>
                  <Dots on={i + 1} total={3} />
                </div>
                <div>
                  <h3 className="h3">
                    {c.a}
                    <br />
                    <span className="dim">{c.b}</span>
                  </h3>
                  <p>{c.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    ),
    when: () => (
      <section className="sec g4 bn">
        <div className="wrap bn__g">
          <Label className="bn__l">{data.whenLabel}</Label>
          <div>
            <Lines
              className="h2"
              lines={data.whenTitle.map((t, i) => ({
                t,
                dim: i === data.whenTitle.length - 1,
              }))}
            />
            <ul className="bn__list">
              {data.when.map((w, i) => (
                <li key={w.t} data-r>
                  <span className="idx">[ {String.fromCharCode(65 + i)} ]</span>
                  <b>{w.t}</b>
                  <p className="dim">{w.d}</p>
                </li>
              ))}
            </ul>
            <div className="bn__s">
              <p data-r>{data.whenText}</p>
              <div data-r>
                <RequestButton>Обговорити проєкт</RequestButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    ),
    included: () => (
      <section className="sec g4 bi">
        <Illustration
          name={data.form}
          className="fx bi__il"
          density={1.4}
          brightness={0.72}
        />
        <Label className="bi__r">{data.includedLabel}</Label>
        <p className="label bi__l" data-r>
          {data.includedLead.split("\n").map((line) => (
            <span key={line}>
              {line}
              <br />
            </span>
          ))}
        </p>
        <div className="bi__g">
          {data.included.map((c) => (
            <article className="bi__c" key={c.t} data-r>
              <h3 className="h3">{c.t}</h3>
              <p>{c.d}</p>
            </article>
          ))}
        </div>
      </section>
    ),
    process: () => (
      <SectionProcess
        left={data.processLeft}
        right={data.processRight}
        title={data.processTitle.map((t, i) => ({
          t,
          dim: i === 1,
          cls: i === 1 ? "sh__i1" : undefined,
        }))}
        steps={data.process}
      />
    ),
    work: () => (
      <section className="sec g2 bp">
        <div className="wrap">
          <div className="sv-end sv-end--t">
            <Lines
              className="h2"
              lines={data.workTitle.map((t, i) => ({
                t,
                dim: i === 1,
                cls: i === 1 ? "ind1" : undefined,
              }))}
            />
          </div>
          <div className="bp__g">
            {work.map((p) => (
              <Link href={`/projects/${p.slug}`} className="bp__c" key={p.slug}>
                <ProjectImage p={p} />
                <div className="bp__m">
                  <p className="label" data-scramble>
                    {p.name}
                  </p>
                  <span className="dim"># {p.tags[0]}</span>
                </div>
              </Link>
            ))}
          </div>
          <div className="bp__go" data-r>
            <Link className="lnk" href="/projects">
              Усі проєкти <Arrow />
            </Link>
          </div>
        </div>
      </section>
    ),
    pricing: () => (
      <PricingCards
        left={data.pricingLeft}
        right={data.pricingRight}
        cards={data.pricing}
        cta={data.pricingCta}
        form={data.form}
      />
    ),
    faq: () => (
      <SectionFaq
        items={data.faq}
        lines={data.faqTitle.map((t, i) => ({ t, dim: i === 1 }))}
        text={data.faqText}
      />
    ),
    cta: () => (
      <SectionCta
        q={data.ctaQ}
        text={data.ctaText}
        tag={data.ctaTag}
        form={data.form}
        action={data.ctaAction}
        lines={data.ctaLines.map((t, i) => ({
          t,
          dim: i === 0 || i === data.ctaLines.length - 1,
          cls: i === 1 ? "ca__ind" : i === 0 ? "ca__r1" : undefined,
        }))}
      />
    ),
  };
  // Перелінковка стоїть перед фінальним закликом, щоб не розривати основний текст сторінки
  const order = data.sectionOrder;
  const ctaAt = order.lastIndexOf("cta");
  const relatedAt = ctaAt === -1 ? order.length : ctaAt;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <Hero
        {...hero}
        side={data.hero}
        sideRest={data.heroRest}
        action={data.heroAction}
        form={data.form}
      />
      {order.map((section, index) => (
        <div key={`${section}-${index}`}>
          {index === relatedAt && <RelatedLinks links={related} />}
          {sections[section]()}
        </div>
      ))}
      {relatedAt === order.length && <RelatedLinks links={related} />}
    </>
  );
}

const HOME: Crumb = { label: "Головна", href: "/" };
const SERVICES_CRUMB: Crumb = { label: "Послуги", href: "/services" };
const linksTo = (slug: string) => childLandings(slug).map((l) => ({ href: `/services/${l.slug}`, label: l.linkLabel }));

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  const projects = getProjects();

  if (s) {
    const data = await getServicePageData(s);
    const crumbs = [HOME, SERVICES_CRUMB, { label: s.short }];
    return (
      <FullServicePage
        hero={{ cap: s.cap, heading: serviceHeading(s), crumbs }}
        data={data}
        projects={await projects}
        related={linksTo(s.slug)}
        jsonLd={servicePageJsonLd({ name: serviceTitle(s), description: serviceDescription(s), path: `/services/${s.slug}`, crumbs, faq: data.faq, priceFrom: s.priceFrom })}
      />
    );
  }

  const landing = findLanding(slug);
  if (!landing) notFound();
  const crumbs = [HOME, SERVICES_CRUMB, ...landingTrail(landing), { label: landing.crumb }];
  // Батьківська сторінка й сусідні ніші: пошуковик бачить зв’язки, а відвідувач має куди піти далі
  const parentLanding = findLanding(landing.parent);
  const parentService = SERVICES.find((x) => x.slug === landing.parent);
  const parentLabel = parentLanding?.linkLabel ?? parentService?.short;
  const related = [
    ...linksTo(landing.slug),
    ...LANDINGS.filter((l) => l.slug !== landing.slug && l.parent !== landing.slug && l.slug !== landing.parent).map((l) => ({ href: `/services/${l.slug}`, label: l.linkLabel })),
    ...(parentLabel ? [{ href: `/services/${landing.parent}`, label: parentLabel }] : []),
  ];
  return (
    <FullServicePage
      hero={{
        cap: landing.cap,
        // Пробіл між рядками потрібен, щоб у тексті заголовка слова не злипалися
        heading: landing.h1.map((line, i) => (
          <Ln key={line} className={`bd-hero__t ${i > 0 ? "ind1" : ""}`} dim={i === landing.h1.length - 1 && landing.h1.length > 1}>
            {line}{i < landing.h1.length - 1 ? " " : ""}
          </Ln>
        )),
        crumbs,
        compact: true,
      }}
      data={landing.data}
      projects={await projects}
      related={related}
      jsonLd={servicePageJsonLd({ name: landing.seoTitle, description: landing.seoDescription, path: `/services/${landing.slug}`, crumbs, faq: landing.data.faq, priceFrom: landing.priceFrom })}
    />
  );
}
