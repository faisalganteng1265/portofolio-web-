"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import styles from "./SkillsSection.module.css";

const orbits = [
  {
    radius: 19,
    duration: 90,
    offset: -90,
    skills: [
      { name: "React", category: "Frontend", icons: ["react"] },
      { name: "TypeScript", category: "Bahasa", icons: ["typescript"] },
      { name: "Solidity", category: "Blockchain", icons: ["solidity"] },
      { name: "Wagmi", category: "Blockchain", icons: ["wagmi"] },
    ],
  },
  {
    radius: 32,
    duration: 115,
    offset: -65,
    skills: [
      { name: "Next.js", category: "Frontend", icons: ["nextdotjs"] },
      { name: "Tailwind CSS", category: "Frontend", icons: ["tailwindcss"] },
      { name: "Node.js", category: "Backend", icons: ["nodedotjs"] },
      { name: "Supabase", category: "Database", icons: ["supabase"] },
      { name: "ethers.js", category: "Blockchain", icons: ["ethers"] },
      { name: "Python", category: "Bahasa", icons: ["python"] },
      { name: "Git", category: "Version control", icons: ["git"] },
      { name: "Figma", category: "Desain", icons: ["figma"] },
    ],
  },
  {
    radius: 45,
    duration: 145,
    offset: -90,
    skills: [
      { name: "Express.js", category: "Backend", icons: ["express"] },
      { name: "SSMS / SQL", category: "Database", icons: ["microsoftsqlserver"] },
      { name: "Kotlin", category: "Mobile", icons: ["kotlin"] },
      { name: "GitHub", category: "Version control", icons: ["github"] },
      { name: "Vercel", category: "Deployment", icons: ["vercel"] },
      { name: "VS Code", category: "Editor", icons: ["vscode"] },
      { name: "HTML / CSS", category: "Frontend", icons: ["html5", "css"] },
      { name: "Performance", category: "Audit web", icons: ["lighthouse"] },
    ],
  },
];

const skills = orbits.flatMap(({ skills }) => skills);

export default function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [inView, setInView] = useState(false);
  const [spotlight, setSpotlight] = useState(0);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const active = skills.find(({ name }) => name === (hovered ?? focused ?? pinned)) ?? skills[spotlight];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .16 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    if (!section || !list) return;

    const alignGrid = () => {
      const offset = list.getBoundingClientRect().top - section.getBoundingClientRect().top;
      section.style.setProperty("--grid-offset", `${offset}px`);
    };

    const observer = new ResizeObserver(alignGrid);
    observer.observe(section);
    observer.observe(list);
    alignGrid();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || hovered || focused || pinned) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!document.hidden && !motion.matches) {
        setSpotlight((current) => (current + 1) % skills.length);
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [inView, hovered, focused, pinned]);

  function preview(name: string, event: PointerEvent) {
    if (event.pointerType === "mouse") setHovered(name);
  }

  function toggleSkill(name: string) {
    setPinned((current) => current === name ? null : name);
  }

  return (
    <section
      id="keahlian"
      aria-labelledby="stack-title"
      ref={sectionRef}
      className={styles.section}
      data-visible={inView}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setPinned(null);
          setHovered(null);
          setFocused(null);
        }
      }}
    >
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}><span aria-hidden="true">ꦱ</span> Stack &amp; alat</p>
            <h2 id="stack-title">Tech <em>Stack</em></h2>
          </div>
          <p>Pilih teknologi untuk menyorot posisinya di orbit.</p>
        </header>

        <div className={styles.layout}>
          <div className={styles.board}>
            <div className={styles.dial} role="group" aria-label="Orbit teknologi">
              <span className={styles.ripples} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <div className={styles.core} aria-hidden="true"><span>ꦱ</span></div>
              {orbits.map((orbit, ring) => (
                <div
                  key={orbit.radius}
                  className={styles.ring}
                  data-reverse={ring % 2 === 1}
                  style={{ "--r": `${orbit.radius}%`, "--duration": `${orbit.duration}s` } as CSSProperties}
                >
                  <span className={styles.guide} aria-hidden="true" />
                  <div className={styles.rotor}>
                    {orbit.skills.map((skill, index) => {
                      const radians = (orbit.offset + (360 / orbit.skills.length) * index) * Math.PI / 180;
                      return (
                        <div
                          key={skill.name}
                          className={styles.slot}
                          style={{
                            "--x": `${Math.cos(radians) * orbit.radius}%`,
                            "--y": `${Math.sin(radians) * orbit.radius}%`,
                          } as CSSProperties}
                        >
                          <div className={styles.upright}>
                            <button
                              type="button"
                              tabIndex={-1}
                              aria-label={skill.name}
                              aria-pressed={pinned === skill.name}
                              data-active={active.name === skill.name}
                              className={styles.token}
                              onPointerEnter={(event) => preview(skill.name, event)}
                              onPointerLeave={() => setHovered(null)}
                              onClick={() => toggleSkill(skill.name)}
                            >
                              {skill.icons.map((icon) => (
                                <Image key={icon} src={`/logo%20bahasa/${icon}.svg`} alt="" width={32} height={32} unoptimized />
                              ))}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.readout} aria-hidden="true">
              <span className={styles.signal} />
              <span key={active.name}>{active.name}</span>
            </div>
          </div>

          <div className={styles.catalog}>
            <h3>{skills.length} teknologi</h3>
            <ul ref={listRef}>
              {skills.map((skill) => (
                <li key={skill.name}>
                  <button
                    type="button"
                    aria-pressed={pinned === skill.name}
                    data-active={active.name === skill.name}
                    onPointerEnter={(event) => preview(skill.name, event)}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) setFocused(skill.name);
                    }}
                    onBlur={() => setFocused(null)}
                    onClick={() => toggleSkill(skill.name)}
                  >
                    <span>{skill.name}</span>
                    <span>{skill.category}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
