import GitHubPanel from "./GitHubPanel";
import styles from "./AboutSection.module.css";

const FACTS = [
  { label: "Peran", text: "Fullstack Web Developer, AI & Blockchain Enthusiast." },
  { label: "Fokus", text: "Web yang terasa hidup tanpa kehilangan fungsi." },
  { label: "Rasa", text: "Aksara & motif Jawa dipakai sebagai bahasa visual, bukan hiasan." },
  { label: "Asal", text: "Tumbuh & belajar di Yogyakarta–Surakarta." },
];

export default function AboutSection() {
  return (
    <section id="tentang" aria-labelledby="tentang-title" className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.mark} aria-hidden="true" />
              Tentang saya
            </p>
            <h2 id="tentang-title" className={styles.heading}>
              Halo, saya <em>Abiyyu</em>
            </h2>
          </div>
          <dl className={styles.facts}>
            {FACTS.map(({ label, text }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </header>
        <GitHubPanel />
      </div>
    </section>
  );
}
