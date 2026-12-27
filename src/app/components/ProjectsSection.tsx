"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { projectList, type Project } from "../data/projects";
import FeaturedProjects from "./FeaturedProjects";
import styles from "./ProjectsSection.module.css";

const projects = projectList.filter((project) => !project.featured);
const total = projects.length;
const shutterRows = Array.from({ length: 8 }, (_, index) => index);
const imageSizes = "(max-width: 760px) 92vw, (max-width: 1440px) 60vw, 860px";
const projectNumber = (index: number) => String(index + 1).padStart(2, "0");

function ProjectImage({
  project,
  variant,
}: {
  project: Project;
  variant: "initial" | "incoming" | "previous";
}) {
  const [ready, setReady] = useState(false);
  const incoming = variant === "incoming";

  return (
    <>
      <Image
        src={project.image}
        alt={variant === "previous" ? "" : `Tangkapan layar ${project.title}`}
        fill
        sizes={imageSizes}
        loading={incoming ? "eager" : "lazy"}
        className={incoming ? styles.incomingImage : styles.image}
        data-ready={ready}
        onLoad={() => setReady(true)}
        onError={() => setReady(true)}
        draggable={false}
      />
      {incoming && ready && (
        <div className={styles.shutters} aria-hidden="true">
          {shutterRows.map((row) => (
            <span key={row} style={{ "--row": row } as CSSProperties} />
          ))}
        </div>
      )}
    </>
  );
}

export default function ProjectsSection() {
  const [{ index, previous, direction }, setSelection] = useState({
    index: 0,
    previous: null as number | null,
    direction: 1,
  });
  const stageRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const archiveRef = useRef<HTMLDetailsElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const project = projects[index];

  function move(offset: number) {
    setSelection(({ index: current }) => ({
      index: (current + offset + total) % total,
      previous: current,
      direction: offset,
    }));
  }

  function select(next: number) {
    setSelection((current) =>
      next === current.index ? current : {
        index: next,
        previous: current.index,
        direction: next > current.index ? 1 : -1,
      },
    );
  }

  function focusIndex(next: number) {
    indexRef.current?.querySelectorAll("button")[next]?.focus({ preventScroll: true });
  }

  function handleIndexKeys(event: KeyboardEvent<HTMLDivElement>) {
    const destinations: Record<string, number> = {
      ArrowLeft: (index - 1 + total) % total,
      ArrowRight: (index + 1) % total,
      Home: 0,
      End: total - 1,
    };
    const next = destinations[event.key];
    if (typeof next !== "number") return;

    event.preventDefault();
    select(next);
    focusIndex(next);
  }

  function moveLight(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const stage = event.currentTarget;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    stage.style.setProperty("--light-x", `${50 + x * 72}%`);
    stage.style.setProperty("--light-y", `${50 + y * 72}%`);
    stage.style.setProperty("--tilt-x", `${y * -5}deg`);
    stage.style.setProperty("--tilt-y", `${x * 6}deg`);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || event.pointerType !== "touch") return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      move(dx < 0 ? 1 : -1);
    }
  }

  return (
    <section id="karya" aria-labelledby="karya-title" className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerTop}>
            <p className={styles.eyebrow}>
              <span aria-hidden="true" className={styles.mark} />
              <b>01</b> Karya pilihan
            </p>
            <a href="#proyek-lainnya" className={styles.indexLink}>
              Proyek lainnya <span aria-hidden="true">↓</span>
            </a>
          </div>
          <h2 id="karya-title" className={styles.heading}>
            <span>Karya yang </span>
            <span>
              <span>dibangun </span>
              <span>dengan rasa</span>
            </span>
          </h2>
        </header>

        <FeaturedProjects />

        <h3 id="proyek-lainnya" className={styles.collectionHeading}>Proyek lainnya</h3>
        <div
          className={styles.showcase}
          data-direction={direction}
          style={{ "--project-accent": project.accent } as CSSProperties}
        >
          <div
            ref={stageRef}
            className={styles.stage}
            role="group"
            aria-label="Pratinjau proyek"
            tabIndex={-1}
            onPointerMove={moveLight}
            onPointerLeave={(event) => {
              for (const property of ["--light-x", "--light-y", "--tilt-x", "--tilt-y"]) {
                event.currentTarget.style.removeProperty(property);
              }
            }}
            onPointerDown={(event) => {
              if (event.pointerType === "touch") {
                swipeStart.current = { x: event.clientX, y: event.clientY };
              }
            }}
            onPointerUp={finishSwipe}
            onPointerCancel={() => { swipeStart.current = null; }}
          >
            <div className={styles.stageLight} aria-hidden="true" />
            <div className={styles.kawung} aria-hidden="true" />
            <div className={styles.orbit} aria-hidden="true"><i /><i /><i /><i /></div>
            <div className={styles.frame}>
              <div className={styles.screen}>
                {previous !== null && <ProjectImage project={projects[previous]} variant="previous" />}
                <ProjectImage
                  key={project.num}
                  project={project}
                  variant={previous === null ? "initial" : "incoming"}
                />
              </div>
            </div>
          </div>

          <div className={styles.details}>
            <div className={styles.counter}>
              <span key={project.num} className={styles.currentNumber}>{projectNumber(index)}</span>
              <span className={styles.total}>/ {projectNumber(total - 1)}</span>
              <span className={styles.category}>{project.tags.find((tag) => tag === "Web2" || tag === "Web3")}</span>
            </div>

            <article key={project.num} className={styles.project} aria-labelledby="active-project">
              <h4 id="active-project">{project.title}</h4>
              <p className={styles.type}>{project.type}</p>
              <p className={styles.description}>{project.description}</p>
              <ul className={styles.tags} aria-label="Teknologi">
                {project.tags.filter((tag) => tag !== "Web2" && tag !== "Web3").map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </article>

            <div className={styles.actions}>
              {project.href && (
                <a href={project.href} target="_blank" rel="noreferrer" className={styles.open}>
                  Buka proyek <span aria-hidden="true">↗</span>
                </a>
              )}
              <div className={styles.arrows} role="group" aria-label="Navigasi karya">
                <button type="button" aria-label="Proyek sebelumnya" onClick={() => move(-1)}>←</button>
                <button type="button" aria-label="Proyek berikutnya" onClick={() => move(1)}>→</button>
              </div>
            </div>
          </div>
        </div>

        <div id="indeks-karya" className={styles.index}>
          <div className={styles.indexHeader}>
            <p>Indeks karya</p>
            <span>01 — {projectNumber(total - 1)}</span>
          </div>
          <div ref={indexRef} className={styles.rail} role="group" aria-label="Pilih proyek" onKeyDown={handleIndexKeys}>
            {projects.map((item, position) => (
              <button
                key={item.num}
                type="button"
                aria-label={`${projectNumber(position)} ${item.title}`}
                aria-current={index === position ? "true" : undefined}
                title={item.title}
                tabIndex={index === position ? 0 : -1}
                onClick={() => select(position)}
              >
                {projectNumber(position)}
              </button>
            ))}
          </div>
          <details ref={archiveRef} className={styles.archive}>
            <summary>Daftar {total} proyek <span aria-hidden="true">+</span></summary>
            <ul>
              {projects.map((item, position) => (
                <li key={item.num}>
                  <button type="button" onClick={() => {
                    select(position);
                    if (archiveRef.current) archiveRef.current.open = false;
                    stageRef.current?.focus({ preventScroll: true });
                    stageRef.current?.scrollIntoView({ block: "start" });
                  }}>
                    <span>{projectNumber(position)}</span> {item.title} <span aria-hidden="true">↗</span>
                  </button>
                </li>
              ))}
            </ul>
          </details>
        </div>
        <p className={styles.srOnly} role="status">
          Proyek {index + 1} dari {total}, {project.title}
        </p>
      </div>
    </section>
  );
}
