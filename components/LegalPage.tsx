import type { ReactNode } from "react";
import { Lines } from "./sections";
import { Crumbs, Label } from "./ui";

/** Юридична сторінка: заголовок і текстова колонка. */
export function LegalPage({
  label,
  crumb,
  lines,
  updated,
  children,
}: {
  label: string;
  crumb: string;
  lines: { t: string; dim?: boolean }[];
  updated: string;
  children: ReactNode;
}) {
  return (
    <section className="sec g2 lg" data-hero>
      <div className="wrap lg__g">
        <div className="lg__l">
          <Crumbs items={[{ label: "Головна", href: "/" }, { label: crumb }]} />
          <Label>{label}</Label>
          <Lines as="h1" className="d100" lines={lines} />
          <p className="small lg__upd">Оновлено: {updated}</p>
        </div>
        <div className="prose lg__body">{children}</div>
      </div>
    </section>
  );
}
