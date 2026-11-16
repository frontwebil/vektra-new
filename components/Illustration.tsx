"use client";

import { useEffect, useRef, useState } from "react";
import { ILLUSTRATIONS, type IllustrationName } from "@/lib/illustrations";
import { ParticleField } from "@/lib/particles";

type Props = {
  name: IllustrationName;
  className?: string;
  fit?: "contain" | "cover";
  /** Вписування на телефоні (до 767px). За замовчуванням — contain. */
  mobileFit?: "contain" | "cover";
  /**
   * Збільшення форми на телефоні, коли cover замінено на contain: чистий contain на вузькому екрані —
   * низька смуга, а так форма вища й лише трохи обрізана з боків.
   */
  mobileZoom?: number;
  zoom?: number;
  density?: number;
  brightness?: number;
  interactive?: boolean;
};

/** На телефоні cover обрізає форму до середини, тож там форма вписується повністю. */
const PHONE = "(max-width: 767px)";

export function Illustration({ name, className = "", fit = "contain", mobileFit = "contain", mobileZoom = 1.5, zoom = 1, density = 1, brightness = 1, interactive = true }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const field = useRef<ParticleField | null>(null);
  const [fallback, setFallback] = useState(false);
  const [phone, setPhone] = useState(false);
  const fitFor = (isPhone: boolean) => (isPhone ? mobileFit : fit);
  const zoomFor = (isPhone: boolean) => (isPhone && fit === "cover" && mobileFit === "contain" ? zoom * mobileZoom : zoom);
  const fitNow = fitFor(phone);
  const zoomNow = zoomFor(phone);

  useEffect(() => {
    const mq = matchMedia(PHONE);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    field.current?.setFit(fitNow, zoomNow);
  }, [fitNow, zoomNow]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallback(true);
      return;
    }
    // контекст створюємо лише коли блок наближається до екрана
    let f: ParticleField | null = null;
    const start = () => {
      try {
        const isPhone = matchMedia(PHONE).matches;
        f = new ParticleField(canvas, name, { fit: fitFor(isPhone), zoom: zoomFor(isPhone), density, brightness, interactive, onFail: () => setFallback(true) });
        field.current = f;
      } catch {
        setFallback(true);
      }
    };
    const near = new IntersectionObserver((e) => {
      if (e[e.length - 1].isIntersecting) {
        near.disconnect();
        start();
      }
    }, { rootMargin: "60% 0px" });
    near.observe(canvas);
    return () => {
      near.disconnect();
      f?.destroy();
      field.current = null;
    };
    // форма змінюється окремо, щоб частинки перетікали, а не створювалися заново
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    field.current?.setIllustration(name);
  }, [name]);

  const def = ILLUSTRATIONS[name];
  return (
    <div className={`il ${className}`} aria-hidden="true">
      {fallback ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={def.src} alt="" style={{ objectFit: fitNow, transform: `scale(${zoomNow})` }} />
      ) : (
        <canvas ref={ref} />
      )}
    </div>
  );
}
