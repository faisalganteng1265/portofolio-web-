"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  achievementFilters,
  achievements,
  type Achievement,
  type AchievementFilter,
} from "../data/achievements";
import OrgLogo from "./OrgLogo";
import { EASE } from "./RevealBits";

function Lightbox({ item, image, onClose }: { item: Achievement; image: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const trigger = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <motion.button
        type="button"
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#050403]/88 backdrop-blur-md"
      />

      <motion.div
        data-lenis-prevent
        initial={{ opacity: 0, y: 26, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.42, ease: EASE }}
        className="relative z-10 grid max-h-[88vh] w-full max-w-5xl overflow-y-auto border border-[#f7efe0]/12 bg-[#0d0b09] lg:grid-cols-[1.15fr_0.85fr]"
        style={{ boxShadow: "0 40px 120px rgba(0,0,0,0.6)" }}
      >
        <div className="relative min-h-[240px] bg-[#080706] lg:min-h-[520px]">
          <Image
            src={image}
            alt={`Dokumentasi ${item.title}`}
            fill
            sizes="(min-width: 1024px) 55vw, 92vw"
            className="object-contain p-3 md:p-5"
          />
        </div>

        <div className="flex flex-col gap-6 p-6 md:p-9">
          <div className="flex items-start justify-between gap-4">
            <span
              className="border px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.22em]"
              style={{
                borderColor: `${item.accent}44`,
                background: `${item.accent}16`,
                color: item.accent,
              }}
            >
              {item.kind === "bootcamp" ? "Bootcamp" : "Kompetisi"}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="grid h-8 w-8 shrink-0 place-items-center border border-[#f7efe0]/15 text-[#c9b99d] transition-colors hover:border-[#d6a44b]/60 hover:text-[#d6a44b]"
              aria-label="Tutup detail"
              ref={closeRef}
            >
              ✕
            </button>
          </div>

          <div>
            <h3
              className="font-black leading-[1.04] text-[#fff7ea]"
              style={{ fontSize: "clamp(1.7rem, 3vw, 2.5rem)" }}
            >
              {item.title}
            </h3>
            <div className="mt-5 flex items-center gap-3.5">
              <OrgLogo
                src={item.logo}
                alt={item.org}
                fallback={item.aksara}
                accent={item.accent}
                size={72}
              />
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c9b99d]">
                  {item.org}
                </p>
                <p className="mt-1 text-[9px] font-black uppercase tracking-[0.18em] text-[#8d8170]">
                  {item.issuer}
                </p>
              </div>
            </div>
          </div>

          <div className="h-px bg-[#f7efe0]/10" />

          {item.desc && <p className="text-sm font-medium leading-[1.9] text-[#a2937d]">{item.desc}</p>}

          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-[8px] font-black uppercase tracking-[0.22em] text-[#6b5f4f]">
                Periode
              </dt>
              <dd className="mt-1.5 text-xs font-black text-[#c9b99d]">{item.period}</dd>
            </div>
            <div>
              <dt className="text-[8px] font-black uppercase tracking-[0.22em] text-[#6b5f4f]">
                Capaian
              </dt>
              <dd className="mt-1.5 text-xs font-black" style={{ color: item.accent }}>
                {item.rankTop} {item.rankMain}
              </dd>
            </div>
          </dl>

          <div className="mt-auto flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="border border-[#f7efe0]/12 bg-[#f7efe0]/[0.04] px-2.5 py-1 text-[7.5px] font-black uppercase tracking-[0.16em] text-[#a2937d]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

const counts = {
  semua: achievements.length,
  kompetisi: achievements.filter((item) => item.kind === "kompetisi").length,
  bootcamp: achievements.filter((item) => item.kind === "bootcamp").length,
};

export default function AchievementsSection() {
  const [filter, setFilter] = useState<AchievementFilter>("semua");
  const [activeItem, setActiveItem] = useState<Achievement | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  const closeCard = useCallback(() => setActiveItem(null), []);
  const visible = filter === "semua" ? achievements : achievements.filter((item) => item.kind === filter);

  return (
    <section
      id="perjalanan"
      aria-labelledby="perjalanan-title"
      className="relative z-20 bg-[#12100d] px-5 py-20 md:px-[4.5vw] lg:py-28"
    >
      <div className="mx-auto max-w-[1380px]">
        <header className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-16">
          <h2 id="perjalanan-title" className="font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-none text-[#f5ebd9]">
            Karya &amp; <em className="text-[#e8b978]">Capaian</em>
          </h2>
          <div role="group" aria-label="Filter capaian" className="flex flex-wrap gap-x-4 gap-y-1">
            {achievementFilters.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={filter === option.id}
                onClick={() => setFilter(option.id)}
                className="min-h-10 text-xs text-[#baaa95] transition-colors hover:text-[#f5ebd9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8b978] aria-pressed:font-semibold aria-pressed:text-[#e8b978]"
              >
                {option.label} <span className="ml-0.5 tabular-nums opacity-75">{counts[option.id]}</span>
              </button>
            ))}
          </div>
        </header>

        <ul className="grid gap-x-10 gap-y-11 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-[6vw] lg:gap-y-16">
          {visible.map((item) => (
            <li key={item.id} className="flex min-w-0 flex-col">
              <p className="mb-4 text-base font-semibold tracking-[0.045em] text-[#e8b978]">
                {item.period}
              </p>
              <h3 className="text-lg font-semibold leading-snug text-[#f5ebd9]">{item.title}</h3>
              <p className="mt-1 text-sm text-[#baaa95]">{item.org}</p>
              <p className="mt-3 text-xs font-medium text-[#e8b978]">{item.rankTop} {item.rankMain}</p>
              {item.desc && <p className="mt-2 max-w-[40ch] text-sm leading-relaxed text-[#c7b8a2]">{item.desc}</p>}
              {item.image && (
                <div className="mt-auto pt-3">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={`Lihat dokumentasi ${item.title}`}
                    onClick={() => {
                      setPortalReady(true);
                      setActiveItem(item);
                    }}
                    className="inline-flex min-h-11 items-center gap-2 text-xs text-[#e8b978] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8b978]"
                  >
                    Lihat dokumentasi <span aria-hidden="true">↗</span>
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

      {portalReady &&
        createPortal(
          <AnimatePresence>
            {activeItem?.image && (
              <Lightbox key={activeItem.id} item={activeItem} image={activeItem.image} onClose={closeCard} />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
