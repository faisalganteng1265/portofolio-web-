// Memperbarui src/app/data/github.json dari GitHub. Butuh GitHub CLI yang sudah login.
// Jalankan: npm run github
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const LOGIN = "faisalganteng1265";
const OUTPUT = new URL("../src/app/data/github.json", import.meta.url);

// Repo yang tidak cocok dengan pola mana pun (termasuk repo privat) masuk "lain".
const CATEGORIES = [
  ["web3", /tacit|mr\.fund|equinox|insurai|monad|chibi|orlance|mantle|verity|shieldyield|dash-fe|verifund|ryvyn|tethra|make-coin/i],
  ["belajar", /ai-?campus|kumon|timudinusyes/i],
  ["klien", /company-?profile|project-hibah|esize|project-cms/i],
  ["kuliah", /deploy-docker|peer-to-peer|soap-api|minio|kriptografi|praktikum|apsikelompok|coffeeshop|web-socket/i],
  ["folio", /portofolio-web|faisalganteng1265\/faisalganteng1265$/i],
];

const graphql = (query) =>
  JSON.parse(execFileSync("gh", ["api", "graphql", "-f", `query=${query}`], { encoding: "utf8" })).data.user;

const profile = graphql(`{ user(login: "${LOGIN}") {
  createdAt
  repositories(privacy: PUBLIC, ownerAffiliations: OWNER) { totalCount }
} }`);

const firstYear = Number(profile.createdAt.slice(0, 4));
const years = Array.from({ length: new Date().getFullYear() - firstYear + 1 }, (_, i) => firstYear + i);
const totals = { contributions: 0, commits: 0, pullRequests: 0, repos: profile.repositories.totalCount };
const days = [];

for (const year of years) {
  const c = graphql(`{ user(login: "${LOGIN}") {
    contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z") {
      totalCommitContributions
      totalPullRequestContributions
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
      commitContributionsByRepository(maxRepositories: 100) {
        repository { nameWithOwner isPrivate }
        contributions(first: 100) { nodes { occurredAt commitCount } }
      }
    }
  } }`).contributionsCollection;

  totals.contributions += c.contributionCalendar.totalContributions;
  totals.commits += c.totalCommitContributions;
  totals.pullRequests += c.totalPullRequestContributions;

  // Warna satu hari mengikuti kategori dengan commit terbanyak pada hari itu.
  const perDay = {};
  for (const { repository, contributions } of c.commitContributionsByRepository) {
    const category = repository.isPrivate
      ? "lain"
      : (CATEGORIES.find(([, pattern]) => pattern.test(repository.nameWithOwner))?.[0] ?? "lain");
    for (const { occurredAt, commitCount } of contributions.nodes) {
      const day = (perDay[occurredAt.slice(0, 10)] ??= {});
      day[category] = (day[category] ?? 0) + commitCount;
    }
  }

  for (const { date, contributionCount } of c.contributionCalendar.weeks.flatMap((w) => w.contributionDays)) {
    if (!contributionCount) continue;
    const top = Object.entries(perDay[date] ?? { lain: 1 }).sort((a, b) => b[1] - a[1])[0][0];
    days.push({ date, count: contributionCount, category: top });
  }
}

const updated = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const data = { login: LOGIN, since: profile.createdAt.slice(0, 10), updated, totals, days };
writeFileSync(OUTPUT, JSON.stringify(data) + "\n");
console.log(`${days.length} hari aktif, ${totals.contributions} kontribusi`);
