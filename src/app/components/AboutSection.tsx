"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import AboutLanyard from "./AboutLanyard";

type DelayStyle = CSSProperties & { "--about-delay"?: string };

const FACTS = [
  { label: "Peran", text: "Fullstack Web Developer, AI, Blokchain Entushiast." },
  { label: "Rasa", text: "Aksara & motif Jawa dipakai sebagai bahasa visual, bukan hiasan." },
  { label: "Fokus", text: "Web yang terasa hidup tanpa kehilangan fungsi." },
  { label: "Asal", text: "Tumbuh & belajar di Yogyakarta–Surakarta." },
] as const;

function Placard({
  corner,
  label,
  text,
  delay,
}: {
  corner: "tl" | "tr" | "bl" | "br";
  label: string;
  text: string;
  delay: string;
}) {
  const top = corner === "tl" || corner === "tr";
  const left = corner === "tl" || corner === "bl";

  const body = (
    <div className={left ? "text-right" : "text-left"}>
      <p className="text-[8px] font-black uppercase tracking-[0.24em] text-[#d6a44b]">{label}</p>
      <p className="mt-1 max-w-[19ch] text-[11px] font-medium leading-[1.55] text-[#9b8f7d]">{text}</p>
    </div>
  );

  return (
    <div
      className={`about-reveal-sub pointer-events-none absolute flex items-center gap-3 ${
        top ? "top-[10%]" : "bottom-[10%]"
      } ${left ? "left-0 right-1/2 justify-end pr-3" : "left-1/2 right-0 pl-3"}`}
      style={{ "--about-delay": delay } as DelayStyle}
    >
      {left && body}
      <span className="h-px flex-1 bg-[#d6a44b]/25" />
      {!left && body}
    </div>
  );
}

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.18 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="tentang"
      data-about-in={inView ? "" : undefined}
      className="relative overflow-hidden bg-[#100d0a]"
      style={{ minHeight: "100svh" }}
    >
      {/* top metadata bar */}
      <div className="about-reveal-sub flex items-center justify-between border-b border-[#f7efe0]/8 px-8 py-4 md:px-12" style={{ "--about-delay": "0ms" } as DelayStyle}>
        <p className="flex items-center gap-3 text-[9px] font-black uppercase tracking-[0.3em] text-[#d6a44b]">
          <span className="h-px w-6 bg-[#d6a44b]/50" />
          Tentang Saya
        </p>
        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#f7efe0]/25">02 · Profile</p>
      </div>

      {/* ── PANGGUNG — kartu ID jadi pusat perhatian ── */}
      <div
        className="relative flex flex-col items-center px-6 py-16 md:py-20"
        style={{ minHeight: "calc(100svh - 49px)" }}
      >
        {/* backdrop tipis */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <Image
            src="/assets/wayang-kulit.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-[0.05] saturate-[0.4] grayscale"
          />
          <div className="tech-grid absolute inset-0 opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#100d0a] via-transparent to-[#100d0a]" />
        </div>

        {/* stage — kartu digantung di tengah, label mengambang seperti label pameran */}
        <div
          className="about-reveal relative mx-auto w-full max-w-2xl"
          style={{ height: "clamp(440px, 64vh, 680px)", "--about-delay": "100ms" } as DelayStyle}
        >
          {/* bingkai vitrin */}
          <span className="pointer-events-none absolute left-0 top-0 h-5 w-5 border-l border-t border-[#d6a44b]/25" aria-hidden="true" />
          <span className="pointer-events-none absolute right-0 top-0 h-5 w-5 border-r border-t border-[#d6a44b]/25" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b border-l border-[#d6a44b]/25" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b border-r border-[#d6a44b]/25" aria-hidden="true" />

          {/* rel tengah — tempat label "bergantung" */}
          <span
            className="pointer-events-none absolute left-1/2 top-[8%] bottom-[8%] hidden w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#d6a44b]/25 to-transparent lg:block"
            aria-hidden="true"
          />

          <AboutLanyard />

          {/* label mengambang — hanya desktop, kartu 3D butuh ruang penuh di layar sempit */}
          <div className="pointer-events-none absolute inset-0 hidden lg:block">
            <Placard corner="tl" label={FACTS[0].label} text={FACTS[0].text} delay="260ms" />
            <Placard corner="tr" label={FACTS[1].label} text={FACTS[1].text} delay="360ms" />
            <Placard corner="bl" label={FACTS[2].label} text={FACTS[2].text} delay="460ms" />
            <Placard corner="br" label={FACTS[3].label} text={FACTS[3].text} delay="560ms" />
          </div>
        </div>

        {/* fakta — versi susun untuk layar sempit */}
        <div
          className="about-reveal-sub mt-10 grid w-full max-w-md grid-cols-2 gap-x-8 gap-y-6 lg:hidden"
          style={{ "--about-delay": "380ms" } as DelayStyle}
        >
          {FACTS.map((f) => (
            <div key={f.label}>
              <p className="text-[8px] font-black uppercase tracking-[0.24em] text-[#d6a44b]">{f.label}</p>
              <p className="mt-1.5 text-[11px] font-medium leading-[1.6] text-[#9b8f7d]">{f.text}</p>
            </div>
          ))}
        </div>

        {/* keterangan — seperti caption di bawah foto pameran */}
        <div className="relative mt-12 text-center">
          <h2
            className="about-reveal-line font-black leading-none text-[#fff7ea]"
            style={{ fontSize: "clamp(1.6rem, 3.4vw, 2.6rem)", "--about-delay": "180ms" } as DelayStyle}
          >
            Halo, saya <span className="font-display not-italic text-[#d6a44b]">Abiyyu</span>.
          </h2>
          <p
            className="about-reveal-sub mt-3 text-[9px] font-black uppercase tracking-[0.34em] text-[#6b5f4f]"
            style={{ "--about-delay": "300ms" } as DelayStyle}
          >
            Interface · Dengan · Rasa
          </p>
        </div>
      </div>
    </section>
  );
}
