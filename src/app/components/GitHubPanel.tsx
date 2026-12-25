"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import github from "../data/github.json";
import styles from "./AboutSection.module.css";

const DAY = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const WEEKDAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

const CATEGORIES = [
  { id: "web3", name: "Web3 & hackathon", note: "Tacit, Equinox, Chibi Arena", color: "#f0b44c" },
  { id: "belajar", name: "Platform belajar", note: "AI Campus, Brainwave, Sinauin", color: "#4fb3a5" },
  { id: "klien", name: "Magang & situs perusahaan", note: "eSize, company profile, CMS", color: "#e2603f" },
  { id: "kuliah", name: "Kuliah & praktikum", note: "Kriptografi, struktur data, mobile", color: "#7f9ce8" },
  { id: "folio", name: "Portofolio", note: "Situs yang sedang kamu buka", color: "#f5ebd9" },
  { id: "lain", name: "Repo privat & lainnya", note: "Isinya tidak bisa ditampilkan", color: "#8f7f6e" },
];
const colorOf = Object.fromEntries(CATEGORIES.map(({ id, color }) => [id, color]));

const BADGES = [
  { id: "pull-shark", name: "Pull Shark", tier: "×3", why: "Pull request yang berhasil di-merge" },
  { id: "pair-extraordinaire", name: "Pair Extraordinaire", tier: "×2", why: "Menulis bareng pull request yang di-merge" },
  { id: "quickdraw", name: "Quickdraw", why: "Menutup issue atau PR dalam lima menit" },
  { id: "yolo", name: "YOLO", why: "Merge pull request tanpa menunggu review" },
];

/* ── Geometri cincin: satu cincin per tahun, tahun terbaru paling luar ── */
const INNER = 112;
const OUTER = 262;
const GAP = 12;
const firstYear = Number(github.since.slice(0, 4));
const lastYear = Number(github.updated.slice(0, 4));
const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
const ringWidth = (OUTER - INNER - GAP * (years.length - 1)) / years.length;
const ringStart = (year: number) => INNER + (year - firstYear) * (ringWidth + GAP);

// Dibulatkan supaya hasil render server dan browser selalu sama persis.
const polar = (radius: number, turn: number) => {
  const angle = turn * Math.PI * 2 - Math.PI / 2;
  return [Math.round(radius * Math.cos(angle) * 100) / 100, Math.round(radius * Math.sin(angle) * 100) / 100];
};
const yearStart = (year: number) => Date.UTC(year, 0, 1);
const yearLength = (year: number) => (yearStart(year + 1) - yearStart(year)) / DAY;

const days = github.days.map((day) => {
  const year = Number(day.date.slice(0, 4));
  const time = Date.parse(day.date);
  const turn = ((time - yearStart(year)) / DAY + 0.5) / yearLength(year);
  const start = ringStart(year);
  // Hari yang lebih sibuk punya garis lebih panjang.
  const reach = 0.42 + 0.58 * Math.min(1, Math.log2(day.count + 1) / 5);
  const [x1, y1] = polar(start, turn);
  const [x2, y2] = polar(start + ringWidth * reach, turn);
  return { ...day, time, year, turn, x1, y1, x2, y2 };
});
const dayByDate = new Map(days.map((day) => [day.date, day]));

const categoryTotals = CATEGORIES.map((category) => ({
  ...category,
  total: days.filter((day) => day.category === category.id).length,
}));
const weekdayTotals = WEEKDAYS.map(
  (_, index) => days.filter((day) => (new Date(day.time).getUTCDay() + 6) % 7 === index).length,
);
const busiestWeekday = Math.max(...weekdayTotals);

const longestStreak = days.reduce(
  (acc, day) => {
    const run = day.time - acc.previous === DAY ? acc.run + 1 : 1;
    return { previous: day.time, run, best: Math.max(acc.best, run) };
  },
  { previous: 0, run: 0, best: 0 },
).best;

const formatNumber = (value: number) => String(value).replace(/\B(?=(\d{3})+$)/g, ".");
const formatDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};

const TOTALS = [
  { value: github.totals.contributions, label: "kontribusi" },
  { value: github.totals.commits, label: "commit" },
  { value: github.totals.pullRequests, label: "pull request" },
  { value: github.totals.repos, label: "repo publik" },
  { value: longestStreak, label: "hari beruntun terpanjang" },
];

const [nowX, nowY] = polar(
  OUTER + 9,
  ((Date.parse(github.updated) - yearStart(lastYear)) / DAY + 0.5) / yearLength(lastYear),
);

export default function GitHubPanel() {
  const panelRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [replay, setReplay] = useState(0);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [previewed, setPreviewed] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [badge, setBadge] = useState(0);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const category = previewed ?? pinned;
  const hovered = hoveredDate ? dayByDate.get(hoveredDate) : undefined;
  const activeCategory = categoryTotals.find(({ id }) => id === category);

  // Satu listener untuk semua garis: posisi pointer diterjemahkan jadi tanggal terdekat.
  const readPointer = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - 0.5) * 640;
    const y = ((event.clientY - box.top) / box.height - 0.5) * 640;
    const radius = Math.hypot(x, y);
    const year = years.find((y) => radius >= ringStart(y) - GAP / 2 && radius <= ringStart(y) + ringWidth + GAP / 2);
    if (!year) return setHoveredDate(null);
    const turn = (Math.atan2(y, x) / (Math.PI * 2) + 1.25) % 1;
    let nearest: (typeof days)[number] | null = null;
    for (const day of days) {
      if (day.year !== year || (category && day.category !== category)) continue;
      if (!nearest || Math.abs(day.turn - turn) < Math.abs(nearest.turn - turn)) nearest = day;
    }
    setHoveredDate(nearest && Math.abs(nearest.turn - turn) < 0.008 ? nearest.date : null);
  };

  const center = hovered
    ? { value: hovered.count, label: "kontribusi", note: formatDate(hovered.date) }
    : activeCategory
      ? { value: activeCategory.total, label: "hari aktif", note: activeCategory.name }
      : { value: days.length, label: "hari aktif", note: "Ketuk untuk putar ulang" };

  return (
    <div ref={panelRef} className={styles.panel} data-shown={shown || undefined}>
      <div className={styles.panelGrid}>
        {/* ── Identitas + badge ── */}
        <div className={styles.identity}>
          <a className={styles.account} href={`https://github.com/${github.login}`} target="_blank" rel="noreferrer">
            <svg viewBox="0 0 16 16" width="28" height="28" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            <span>
              <b>{github.login}</b>
              <small>di GitHub sejak {formatDate(github.since).slice(3).trim()}</small>
            </span>
          </a>

          <div className={styles.avatar}>
            <Image src="/assets/avatar-github.png" alt="Foto profil Abiyyu Faisal Akmal" width={460} height={460} sizes="250px" />
          </div>

          <div className={styles.shelf} role="group" aria-label="Achievement GitHub">
            {BADGES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={badge === index}
                aria-label={item.name}
                onClick={() => setBadge(index)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setBadge(index)}
                style={{ "--i": index } as CSSProperties}
              >
                <Image src={`/github/${item.id}.png`} alt="" width={96} height={96} />
                {item.tier && <span>{item.tier}</span>}
              </button>
            ))}
          </div>
          <p className={styles.badgeInfo} aria-live="polite">
            <b>{BADGES[badge].name}</b>
            <span>{BADGES[badge].why}</span>
          </p>
        </div>

        {/* ── Cincin ritme ── */}
        <figure className={styles.rhythm}>
          <figcaption>Ritme kerja: setiap garis adalah satu hari aktif</figcaption>
          <div className={styles.dial}>
            <svg
              viewBox="-320 -320 640 640"
              role="img"
              aria-label={`${days.length} hari aktif di GitHub dari ${formatDate(github.since)} sampai ${formatDate(github.updated)}`}
              onPointerMove={readPointer}
              onPointerDown={readPointer}
              onPointerLeave={() => setHoveredDate(null)}
            >
              {years.map((year) => (
                <circle
                  key={year}
                  r={ringStart(year) + ringWidth / 2}
                  fill="none"
                  strokeWidth={ringWidth}
                  className={styles.ring}
                />
              ))}
              {MONTHS.map((month, index) => {
                const [x1, y1] = polar(INNER, index / 12);
                const [x2, y2] = polar(OUTER + 8, index / 12);
                const [tx, ty] = polar(OUTER + 32, (index + 0.5) / 12);
                return (
                  <g key={month}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} className={styles.spoke} />
                    <text x={tx} y={ty} className={styles.month}>{month}</text>
                  </g>
                );
              })}
              <g key={replay} className={styles.ticks}>
                {days.map((day, index) => (
                  <line
                    key={day.date}
                    x1={day.x1}
                    y1={day.y1}
                    x2={day.x2}
                    y2={day.y2}
                    pathLength={1}
                    stroke={colorOf[day.category]}
                    data-dim={(category && day.category !== category) || undefined}
                    data-hover={day.date === hoveredDate || undefined}
                    style={{ "--d": `${index * 6}ms` } as CSSProperties}
                  />
                ))}
              </g>
              {years.map((year) => (
                <text key={year} x={8} y={-(ringStart(year) + ringWidth / 2)} className={styles.year}>{year}</text>
              ))}
              <circle cx={nowX} cy={nowY} r={4} className={styles.now} />
            </svg>
            <button type="button" className={styles.center} onClick={() => setReplay((n) => n + 1)}>
              <strong>{center.value}</strong>
              <b>{center.label}</b>
              <small>{center.note}</small>
            </button>
          </div>
        </figure>

        {/* ── Legenda + hari dalam seminggu ── */}
        <div className={styles.breakdown}>
          <p className={styles.range}>{formatDate(github.since)} – {formatDate(github.updated)}</p>
          <ul className={styles.legend}>
            {categoryTotals.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={pinned === item.id}
                  data-dim={(category && category !== item.id) || undefined}
                  onClick={() => setPinned((current) => (current === item.id ? null : item.id))}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setPreviewed(item.id)}
                  onPointerLeave={() => setPreviewed(null)}
                >
                  <i style={{ background: item.color }} />
                  <span>
                    <b>{item.name}</b>
                    <small>{item.note}</small>
                  </span>
                  <strong>{item.total}</strong>
                </button>
              </li>
            ))}
          </ul>
          <p className={styles.weekTitle}>Hari aktif per hari dalam seminggu</p>
          <ol className={styles.week}>
            {weekdayTotals.map((total, index) => (
              <li key={WEEKDAYS[index]}>
                <b>{total}</b>
                <i style={{ height: `${Math.round((total / busiestWeekday) * 52)}px`, "--i": index } as CSSProperties} />
                <abbr title={WEEKDAYS[index]}>{WEEKDAYS[index].slice(0, 3)}</abbr>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <dl className={styles.totals}>
        {TOTALS.map(({ value, label }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{formatNumber(value)}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.source}>
        Data dari GitHub per {formatDate(github.updated)}. Total kontribusi termasuk repo privat, sedangkan commit
        hanya menghitung yang bisa dilihat publik.
      </p>
    </div>
  );
}
