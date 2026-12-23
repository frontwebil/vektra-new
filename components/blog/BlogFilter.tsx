"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Label } from "@/components/ui";

gsap.registerPlugin(ScrollTrigger);

type Tab = { key: string; label: string; count: number };
type Item = { slug: string; category: string; featured: boolean; node: ReactNode };

function articlesWord(n: number) {
  const d = n % 10;
  const dd = n % 100;
  if (d === 1 && dd !== 11) return "стаття";
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return "статті";
  return "статей";
}

const hrefFor = (key: string | null) => (key ? `/blog?category=${key}` : "/blog");

/**
 * Категорії блогу фільтруються в браузері: усі картки вже є на сторінці, тож перемикання
 * миттєве. Старі картки м’яко зникають, нові з’являються по черзі, а під вкладками біжить лінія.
 * Адреса оновлюється через history, тож посилання на категорію й кнопка «Назад» працюють.
 */
export function BlogFilter({ initial, total, tabs, items }: { initial: string | null; total: number; tabs: Tab[]; items: Item[] }) {
  const [active, setActive] = useState(initial);
  const [shown, setShown] = useState(initial);
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const entering = useRef(false);
  const keys = useRef(new Set(tabs.map((t) => t.key)));

  const visible = (key: string | null) => (key ? items.filter((i) => i.category === key) : items.filter((i) => !i.featured));
  const count = active ? tabs.find((t) => t.key === active)?.count ?? 0 : total;

  const cardsNow = () => Array.from(list.current?.querySelectorAll<HTMLElement>("[data-card]:not([hidden])") ?? []);

  const switchTo = (next: string | null, push: boolean) => {
    if (push) window.history.pushState(null, "", hrefFor(next));
    setActive(next);
    const cards = cardsNow();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !cards.length) {
      setShown(next);
      return;
    }
    setBusy(true);
    gsap.killTweensOf(cards);
    gsap.to(cards, {
      autoAlpha: 0,
      y: 16,
      duration: 0.2,
      ease: "power2.in",
      stagger: { amount: 0.08 },
      onComplete: () => {
        entering.current = true;
        setShown(next);
      },
    });
  };

  const onTab = (e: MouseEvent<HTMLAnchorElement>, next: string | null) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (next === active) return;
    switchTo(next, true);
  };

  // Нові картки з’являються по черзі, щойно React показав їх у сітці
  useLayoutEffect(() => {
    if (!entering.current) return;
    entering.current = false;
    const cards = cardsNow();
    gsap.fromTo(
      cards,
      { autoAlpha: 0, y: 28 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.55,
        ease: "power3.out",
        stagger: { amount: Math.min(0.25, (cards.length - 1) * 0.05) },
        clearProps: "transform,opacity,visibility",
        onComplete: () => setBusy(false),
      },
    );
    // висота сітки змінилась: тригери анімацій нижче мають перерахувати позиції
    ScrollTrigger.refresh();
  }, [shown]);

  // Перший показ: картки виїжджають при прокрутці, як решта блоків сайту
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = cardsNow();
    gsap.set(cards, { autoAlpha: 0, y: 28 });
    const triggers = ScrollTrigger.batch(cards, {
      start: "top 88%",
      once: true,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity,visibility" }),
    });
    return () => {
      triggers.forEach((t) => t.kill());
      gsap.set(cards, { clearProps: "transform,opacity,visibility" });
    };
    // лише при першому показі сторінки
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Кнопки «Назад» і «Вперед» браузера
  useEffect(() => {
    const onPop = () => {
      const raw = new URLSearchParams(window.location.search).get("category");
      const next = raw && keys.current.has(raw) ? raw : null;
      if (window.location.pathname === "/blog") switchTo(next, false);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // switchTo бере актуальні значення з DOM і стану на момент виклику
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shownSet = new Set(visible(shown).map((i) => i.slug));

  return (
    <>
      <div className={`bl-bar ${busy ? "is-busy" : ""}`}>
        <div className="bl-bar__head">
          <Label>(02) / Articles</Label>
          <span className="bl-bar__count" aria-live="polite">
            {count} {articlesWord(count)}
          </span>
        </div>
        {tabs.length > 1 && (
          <nav className="bl-tabs" aria-label="Категорії статей">
            <a href="/blog" onClick={(e) => onTab(e, null)} className={`bl-tab ${active ? "" : "is-on"}`} aria-current={active ? undefined : "page"}>
              Усі<sup>{total}</sup>
            </a>
            {tabs.map((c) => (
              <a
                key={c.key}
                href={hrefFor(c.key)}
                onClick={(e) => onTab(e, c.key)}
                className={`bl-tab ${active === c.key ? "is-on" : ""}`}
                aria-current={active === c.key ? "page" : undefined}
              >
                {c.label}
                <sup>{c.count}</sup>
              </a>
            ))}
          </nav>
        )}
        <span className="bl-bar__load" aria-hidden="true" />
      </div>

      <div className="bl-list" ref={list} aria-busy={busy}>
        {items.map((i) => (
          <div className="bl-list__i" data-card key={i.slug} hidden={!shownSet.has(i.slug)}>
            {i.node}
          </div>
        ))}
      </div>
    </>
  );
}
