"use client";

import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import styles from "./ScrollHero.module.css";

export default function ScrollHero() {
  const titleRef = useRef<HTMLHeadingElement>(null);

  function moveLight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;

    titleRef.current?.querySelectorAll<HTMLSpanElement>("[data-name]").forEach((line) => {
      const bounds = line.getBoundingClientRect();
      line.style.setProperty("--light-x", `${event.clientX - bounds.left}px`);
      line.style.setProperty("--light-y", `${event.clientY - bounds.top}px`);
    });
  }

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className={styles.hero}
      onPointerMove={moveLight}
      onPointerLeave={() => {
        titleRef.current?.querySelectorAll<HTMLSpanElement>("[data-name]").forEach((line) => {
          line.style.removeProperty("--light-x");
          line.style.removeProperty("--light-y");
        });
      }}
    >
      <div className={styles.titleBlock}>
        <h1 ref={titleRef} id="hero-title" className={styles.title}>
          <span className={styles.dotted} data-name="Abiyyu">Abiyyu</span>{" "}
          <span className={styles.dotted} data-name="Faisal Akmal">Faisal Akmal</span>
        </h1>
      </div>

      <div className={styles.portrait}>
        <Image
          src="/assets/faisal-hero-hd.png"
          alt="Abiyyu Faisal Akmal mengenakan batik"
          fill
          fetchPriority="high"
          loading="eager"
          sizes="(max-width: 760px) 100vw, (max-width: 1680px) 56vw, 940px"
        />
      </div>

      <div className={styles.details}>
        <p className={styles.role}>Fullstack <em>Developer</em></p>
        <p className={styles.focus}>Membangun aplikasi web dan bereksperimen dengan AI serta blockchain.</p>
        <a href="#karya" className={styles.workLink}>
          Lihat karya <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
