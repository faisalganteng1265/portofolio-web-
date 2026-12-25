"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projectList, type Project } from "../data/projects";
import styles from "./FeaturedProjects.module.css";

const featured = projectList.filter((project) => project.featured);
const [lead, left, right] = featured;
const opening = [left, lead, right];
const sizes = "(max-width: 860px) 91vw, (max-width: 1500px) 35vw, 485px";
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const chapterId = (project: Project) => `unggulan-${project.num}`;
const chapterNumber = (index: number) => String(index + 1).padStart(2, "0");

function Screenshot({ project, decorative = false }: { project: Project; decorative?: boolean }) {
  return (
    <Image
      src={project.image}
      alt={decorative ? "" : `Tangkapan layar ${project.title}`}
      fill
      sizes={sizes}
      draggable={false}
    />
  );
}

export default function FeaturedProjects() {
  const sectionRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const previewSlotRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const strip = stripRef.current;
    const slot = previewSlotRef.current;
    const center = strip?.children[1];
    const gallery = section?.closest("#karya");
    if (!section || !strip || !slot || !center || !gallery) return;

    const chapters = Array.from(section.querySelectorAll("[data-chapter]"));
    const layers = slot.querySelectorAll<HTMLElement>("[data-preview-layer]");
    const motion = window.matchMedia("(min-width: 861px) and (min-height: 551px) and (prefers-reduced-motion: no-preference)");
    let pending: number | null = null;
    let visibleChapter = 0;

    const update = () => {
      pending = null;
      if (!motion.matches) {
        delete section.dataset.motion;
        return;
      }

      const origin = center.getBoundingClientRect();
      const destination = slot.getBoundingClientRect();
      if (!destination.width) return;

      const height = window.innerHeight;
      const headingOffset = origin.top - gallery.getBoundingClientRect().top;
      const start = Math.min(height * .69, headingOffset - 24);
      const distance = Math.max(1, Math.min(height * .55, start - height * .05));
      const progress = clamp((start - origin.top) / distance);
      const travel = Math.pow(progress, 2.4);
      const positions = chapters.map((chapter) => chapter.getBoundingClientRect().top);
      const wipes = positions.map((top, index) =>
        index === 0 ? 1 : clamp((height * .69 - top) / (height * .33)),
      );
      const next = Math.max(0, wipes.findLastIndex((wipe) => wipe >= .5));

      strip.style.setProperty("--slide-in", `${progress * origin.width}px`);
      strip.style.setProperty("--side-opacity", String(1 - progress));
      const offsetX = (origin.left - destination.left) * (1 - travel);
      const offsetY = (origin.top - destination.top) * (1 - travel);
      const scale = 1 + (origin.width / destination.width - 1) * (1 - travel);
      slot.style.setProperty("--preview-transform", `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale})`);
      slot.style.setProperty("--counter-opacity", String(clamp((progress - .82) / .18)));
      layers.forEach((layer, index) => {
        layer.style.setProperty("--wipe", `${(1 - wipes[index]) * 100}%`);
        layer.style.setProperty("--zoom", String(1 + (1 - wipes[index]) * .12));
      });
      section.dataset.motion = "true";

      if (next !== visibleChapter) {
        visibleChapter = next;
        setActive(next);
      }
    };

    function schedule() {
      if (pending === null) pending = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(section);
    observer.observe(strip);
    observer.observe(slot);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    schedule();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      if (pending !== null) cancelAnimationFrame(pending);
      delete section.dataset.motion;
    };
  }, []);

  return (
    <section ref={sectionRef} aria-labelledby="unggulan-title" className={styles.featured}>
      <h3 id="unggulan-title" className={styles.label}>Proyek unggulan</h3>

      <div ref={stripRef} className={styles.strip} aria-hidden="true">
        {opening.map((project) => (
          <div key={project.num} className={styles.panel}>
            <Screenshot project={project} decorative />
          </div>
        ))}
      </div>

      <div className={styles.story}>
        <nav className={styles.navigation} aria-label="Navigasi proyek unggulan">
          {featured.map((project, index) => (
            <a
              key={project.num}
              href={`#${chapterId(project)}`}
              aria-current={active === index ? "location" : undefined}
            >
              <span>{chapterNumber(index)}</span>
              {project.title}
            </a>
          ))}
        </nav>

        <div ref={previewSlotRef} className={styles.previewSlot} aria-hidden="true">
          <div className={styles.preview}>
            {featured.map((project) => (
              <div key={project.num} data-preview-layer className={styles.layer}>
                <Screenshot project={project} decorative />
              </div>
            ))}
            <span className={styles.counter}>{chapterNumber(active)} / {chapterNumber(featured.length - 1)}</span>
          </div>
        </div>

        <div className={styles.chapters}>
          {featured.map((project, index) => (
            <article key={project.num} id={chapterId(project)} data-chapter className={styles.chapter}>
              <div className={styles.inlinePreview}>
                <Screenshot project={project} />
              </div>
              <div className={styles.chapterText}>
                <p className={styles.number}>{chapterNumber(index)} / {chapterNumber(featured.length - 1)}</p>
                <h4>{project.title}</h4>
                <p className={styles.type}>{project.type}</p>
                <p className={styles.description}>{project.description}</p>
                {project.href && (
                  <a href={project.href} target="_blank" rel="noreferrer" className={styles.link}>
                    Buka {project.title} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
