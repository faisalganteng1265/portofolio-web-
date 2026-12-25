"use client";

import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import styles from "./NavBar.module.css";

const sections = [
  { id: "home", label: "Beranda", tone: "paper" },
  { id: "tentang", label: "Tentang", tone: "earth" },
  { id: "karya", label: "Pilihan Karya", tone: "gold" },
  { id: "keahlian", label: "Tech Stack", tone: "paper" },
  { id: "perjalanan", label: "Pencapaian", tone: "earth" },
  { id: "experience", label: "Pengalaman", tone: "copper" },
];

export default function NavBar() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const hash = event.currentTarget.hash;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    dialogRef.current?.close();
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);

    requestAnimationFrame(() => {
      const focusTarget = target.querySelector<HTMLElement>("h1, h2") ?? target;
      if (!focusTarget.hasAttribute("tabindex")) focusTarget.tabIndex = -1;
      focusTarget.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="portfolio-menu"
        onClick={() => {
          dialogRef.current?.showModal();
          setOpen(true);
        }}
      >
        <span className={styles.menuIcon} aria-hidden="true"><i /><i /></span>
        Menu
      </button>
      <dialog
        ref={dialogRef}
        id="portfolio-menu"
        aria-labelledby="menu-title"
        className={styles.dialog}
        data-lenis-prevent
        onClose={() => setOpen(false)}
      >
        <div className={styles.shell}>
          <header className={styles.top}>
            <h2 id="menu-title" className={styles.wordmark}>Abiyyu <em>Faisal</em></h2>
            <button type="button" className={styles.close} onClick={() => dialogRef.current?.close()}>
              Tutup <span aria-hidden="true">×</span>
            </button>
          </header>

          <nav aria-label="Navigasi utama" className={styles.navigation}>
            <ul>
              {sections.map(({ id, label, tone }, index) => (
                <li key={id} style={{ "--index": index } as CSSProperties}>
                  <a href={`#${id}`} data-tone={tone} onClick={navigate}>
                    <span>{label}</span>
                    <span aria-hidden="true" className={styles.arrow}>↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <footer className={styles.footer}>
            <a href="#kontak" onClick={navigate}>Kontak <span aria-hidden="true">↗</span></a>
          </footer>
        </div>
      </dialog>
    </>
  );
}
