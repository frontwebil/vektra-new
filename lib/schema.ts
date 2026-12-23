import { SITE_URL } from "@/lib/site";

type Crumb = { label: string; href?: string };

/** JSON-LD сторінки послуги: Service, BreadcrumbList і FAQPage в одному графі. */
export function servicePageJsonLd({
  name,
  description,
  path,
  crumbs,
  faq,
  priceFrom,
}: {
  name: string;
  description: string;
  path: string;
  crumbs: Crumb[];
  faq: { q: string; a: string }[];
  priceFrom?: number;
}) {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name,
        description,
        url,
        serviceType: name,
        inLanguage: "uk-UA",
        areaServed: { "@type": "Country", name: "Україна" },
        provider: { "@id": `${SITE_URL}/#organization` },
        ...(priceFrom
          ? { offers: { "@type": "AggregateOffer", lowPrice: priceFrom, priceCurrency: "USD", url } }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.label,
          item: `${SITE_URL}${c.href ?? path}`,
        })),
      },
      ...(faq.length
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: faq.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
    ],
  };
}

export const jsonLdScript = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
