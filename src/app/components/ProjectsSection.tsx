"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { projectList as projects, type Project } from "../data/projects";

// dua baris marquee — dibagi rata dari daftar proyek
const HALF  = Math.ceil(projects.length / 2);
const ROW_A = projects.slice(0, HALF);
const ROW_B = projects.slice(HALF);

const PANEL_W = 300; // px — lebar teks yang muncul di sebelah kanan gambar aktif

// ── satu unit di dalam marquee: gambar + teks yang nempel & buka di sebelahnya ──
function MarqueeCard({
  project,
  cardKey,
  activeKey,
  onEnter,
  onLeave,
}: {
  project: Project;
  cardKey: string;
  activeKey: string | null;
  onEnter: (key: string, p: Project) => void;
  onLeave: () => void;
}) {
  const isActive = activeKey === cardKey;
  const isDimmed = activeKey !== null && !isActive;
  const stack = project.tags.includes("Web3")
    ? "Web3"
    : project.tags.includes("Web2")
      ? "Web2"
      : "Project";
  const isWeb3 = stack === "Web3";

  return (
    <div className="flex shrink-0 items-stretch">
      <div
        onMouseEnter={() => onEnter(cardKey, project)}
        onMouseLeave={onLeave}
        className="relative shrink-0 overflow-hidden border transition-[opacity,border-color] duration-300"
        style={{
          width: 360,
          height: 232,
          borderColor: isActive ? "#d6a44b8c" : "rgba(247,239,224,0.1)",
          opacity: isDimmed ? 0.32 : 1,
        }}
      >
        <Image
          src={project.image}
          alt={project.title}
          fill
          sizes="360px"
          quality={45}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#100d0a]/75 via-transparent to-transparent" />
        <span className="absolute left-2.5 top-2.5 border border-[#d6a44b]/35 bg-[#100d0a]/70 px-2 py-1 text-[8px] font-black uppercase tracking-[0.16em] text-[#d6a44b]">
          {project.num}
        </span>
        <span
          className="absolute right-2.5 top-2.5 border px-2 py-1 text-[8px] font-black uppercase tracking-[0.16em]"
          style={{
            borderColor: isWeb3 ? "#d6a44b55" : "#a7352255",
            background: isWeb3 ? "#d6a44b18" : "#a7352218",
            color: isWeb3 ? "#d6a44b" : "#a73522",
          }}
        >
          {stack}
        </span>
        {project.href && (
          <a
            href={project.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`Lihat project ${project.title}`}
            onFocus={() => onEnter(cardKey, project)}
            onBlur={onLeave}
            className="absolute inset-0"
          />
        )}
      </div>

      {/* ── teks yang buka ke samping, dorong kartu berikutnya ── */}
      <div
        className="overflow-hidden transition-[width,opacity] duration-[420ms] ease-out"
        style={{
          width: isActive ? PANEL_W : 0,
          opacity: isActive ? 1 : 0,
          height: 232,
        }}
      >
        <div
          className="flex h-full flex-col justify-center pl-6 pr-2"
          style={{ width: PANEL_W }}
        >
          <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#a73522]">
            {project.num} · {project.type}
          </p>
          <h3 className="mt-2 text-xl font-black leading-[1.08] text-[#fff7ea]">
            {project.title}
          </h3>
          <p className="mt-2 line-clamp-3 max-w-[30ch] text-xs font-medium leading-5 text-[#a2937d]">
            {project.description}
          </p>
          {project.href && (
            <a
              href={project.href}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex w-fit items-center gap-2 border border-[#d6a44b]/40 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.18em] text-[#d6a44b] transition-colors hover:bg-[#d6a44b]/10"
            >
              Lihat Project <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

// ── satu baris marquee (loop tanpa henti, berhenti saat ada kartu di-hover) ──
function MarqueeRow({
  items,
  rowId,
  reverse,
  activeKey,
  onEnter,
  onLeave,
}: {
  items: Project[];
  rowId: string;
  reverse?: boolean;
  activeKey: string | null;
  onEnter: (key: string, p: Project) => void;
  onLeave: () => void;
}) {
  const isPaused = activeKey !== null;
  return (
    <div className="overflow-hidden">
      <div
        className={`flex w-max gap-6 ${reverse ? "marquee-track-reverse" : "marquee-track"}`}
        style={{ animationPlayState: isPaused ? "paused" : "running" }}
      >
        {[...items, ...items].map((project, i) => {
          const cardKey = `${rowId}-${project.title}-${i}`;
          return (
            <MarqueeCard
              key={cardKey}
              cardKey={cardKey}
              project={project}
              activeKey={activeKey}
              onEnter={onEnter}
              onLeave={onLeave}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subRef     = useRef<HTMLParagraphElement>(null);
  const [active, setActive] = useState<{ key: string; project: Project } | null>(null);

  const handleEnter = (key: string, project: Project) => setActive({ key, project });
  const handleLeave = () => setActive(null);

  // toggle latar terang/gelap cuma dipakai di mobile (grid statis, bukan scroll-jacking)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.innerWidth >= 768) return;

    const state = { isLight: false };
    const setLightMode = (isLight: boolean) => {
      if (state.isLight === isLight) return;
      state.isLight = isLight;
      section.style.backgroundColor = isLight ? "#f5f0e8" : "#100d0a";
      if (headingRef.current) headingRef.current.style.color = isLight ? "#1a100a" : "#fff7ea";
      if (subRef.current) subRef.current.style.color = isLight ? "#7a6a58" : "#4b3f30";
    };

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.32;
      setLightMode(rect.top < triggerY && rect.bottom > triggerY);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      section.style.backgroundColor = "#100d0a";
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="karya"
      style={{
        backgroundColor: "#100d0a",
        transition: "background-color 0.75s cubic-bezier(0.4,0,0.2,1)",
      }}
    >

      {/* ── Header ── */}
      <div className="px-5 pt-20 pb-10 md:px-10 lg:pt-24">
        <div className="mx-auto max-w-7xl">
          <p className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.28em] text-[#d6a44b]">
            <span className="h-px w-8 bg-[#d6a44b]/60" />
            ꦥꦶꦭꦶꦃꦏꦂꦪ · Pilihan Karya
          </p>
          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <h2
              ref={headingRef}
              className="font-black leading-[0.92]"
              style={{ fontSize: "clamp(2.4rem,5vw,4.5rem)", color: "#fff7ea", transition: "color 0.25s ease" }}
            >
              Visual kuat,{" "}
              <span className="text-[#d6a44b]">tetap fungsional.</span>
            </h2>
            <div className="flex items-center gap-6">
              {/* counter — nomor proyek yang lagi di-hover di desktop */}
              <div className="text-right">
                <span className="text-[2.5rem] font-black leading-none text-[#d6a44b] tabular-nums">
                  {active ? active.project.num : "—"}
                </span>
                <span className="text-[1rem] font-black text-[#4b3f30]">
                  /{String(projects.length).padStart(2, "0")}
                </span>
              </div>
              <p
                ref={subRef}
                className="max-w-[26ch] text-sm font-medium leading-6"
                style={{ color: "#4b3f30", transition: "color 0.25s ease" }}
              >
                <span className="md:hidden">{projects.length} proyek dalam grid, scroll biasa.</span>
                <span className="hidden md:inline">Arahkan kursor ke gambar buat lihat detail proyeknya.</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile grid gallery ── */}
      <div className="px-5 pb-16 md:hidden">
        <div className="mb-5 flex items-center justify-between border-y border-[#f7efe0]/8 py-3">
          <p className="text-[8px] font-black uppercase tracking-[0.22em] text-[#d6a44b]">
            Semua Karya
          </p>
          <p className="text-[8px] font-black uppercase tracking-[0.22em] text-[#4b3f30]">
            {projects.length} shipped
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          {projects.map((project, i) => {
            const stack = project.tags.includes("Web3")
              ? "Web3"
              : project.tags.includes("Web2")
                ? "Web2"
                : "Project";
            const isWeb3 = stack === "Web3";

            return (
              <article
                key={project.title}
                className="reveal group overflow-hidden border border-[#f7efe0]/10 bg-[#130f0b] shadow-[0_10px_32px_rgba(0,0,0,0.3)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="45vw"
                    quality={45}
                    className="object-cover transition-transform duration-500 active:scale-[1.04]"
                    priority={i < 4}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#130f0b]/80 via-transparent to-transparent" />
                  <span className="absolute left-2 top-2 border border-[#d6a44b]/35 bg-[#100d0a]/70 px-1.5 py-0.5 text-[6px] font-black uppercase tracking-[0.14em] text-[#d6a44b] backdrop-blur-sm">
                    {project.num}
                  </span>
                  <span
                    className="absolute right-2 top-2 border px-1.5 py-0.5 text-[6px] font-black uppercase tracking-[0.14em] backdrop-blur-sm"
                    style={{
                      borderColor: isWeb3 ? "#d6a44b55" : "#a7352255",
                      background: isWeb3 ? "#d6a44b18" : "#a7352218",
                      color: isWeb3 ? "#d6a44b" : "#a73522",
                    }}
                  >
                    {stack}
                  </span>
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Lihat project ${project.title}`}
                    className="absolute inset-0"
                  />
                </div>

                <div className="relative p-3">
                  <p className="truncate text-[7px] font-black uppercase tracking-[0.16em] text-[#a73522]">
                    {project.type}
                  </p>
                  <h3 className="mt-1.5 truncate text-sm font-black leading-none text-[#fff7ea]">
                    {project.title}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {project.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="border border-[#f7efe0]/10 bg-[#f7efe0]/[0.03] px-1.5 py-0.5 text-[6px] font-black uppercase tracking-[0.12em] text-[#8d8170]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* ── Desktop marquee gallery ── */}
      <div className="hidden pb-20 pl-6 md:block xl:pl-10">
        <div className="relative overflow-hidden">
          <p
            className="pointer-events-none absolute -bottom-8 left-0 select-none font-black uppercase leading-none text-[#f7efe0]"
            style={{ fontSize: "clamp(4rem,7vw,7rem)", opacity: 0.035 }}
            aria-hidden="true"
          >
            Karya
          </p>

          <div className="relative flex flex-col gap-6">
            <MarqueeRow
              items={ROW_A}
              rowId="a"
              activeKey={active?.key ?? null}
              onEnter={handleEnter}
              onLeave={handleLeave}
            />
            <MarqueeRow
              items={ROW_B}
              rowId="b"
              reverse
              activeKey={active?.key ?? null}
              onEnter={handleEnter}
              onLeave={handleLeave}
            />
          </div>
        </div>
      </div>

      {/* ── Bottom strip ── */}
      <div className="bg-[#f5f0e8] px-8 py-10 md:flex md:items-center md:justify-between">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#a73522]">
            ꦠꦩ꧀ꦧꦃꦭꦒꦶ · Masih ada lagi
          </p>
          <p className="mt-1 text-sm font-medium text-[#7a6a58]">
            Lebih banyak proyek sedang dikerjakan.
          </p>
        </div>
        <a
          className="mt-4 inline-flex items-center gap-2 border border-[#1a100a]/14 px-5 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#1a100a] transition-colors hover:border-[#d6a44b]/50 hover:text-[#d6a44b] md:mt-0"
          href="https://github.com/"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}
