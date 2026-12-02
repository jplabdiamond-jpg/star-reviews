#!/usr/bin/env node
/*
 * コラムの自動公開スクリプト（GitHub Actions で実行）。free-bizdocs 方式の star-reviews 版。
 * - 公開ペースのガード（火・金に1本／取りこぼしは翌日以降に自動で拾う）を満たすか判定する。
 * - shared/blog/articles/*.ts の中から「下書き（published: false）」を queueOrder 昇順で1本選ぶ。
 * - その記事を published: true にし、date を本日(JST)へ書き換える＝公開。
 * - 実際の commit / push / デプロイ / IndexNow 通知はワークフロー側。本スクリプトは判定とファイル書換のみ。
 * - 結果を publish-result.json に出力（{ published, slug, title, url, reason }）。
 * - PUBLISH_MODE=dry のときは書き換えず判定だけ（テスト用）。
 */
import fs from "node:fs";
import path from "node:path";

const ARTICLES_DIR = "shared/blog/articles";
const RESULT = "publish-result.json";
const BASE = "https://star-reviews.net";
const DRY = (process.env.PUBLISH_MODE || "").trim() === "dry";

const jst = new Date(Date.now() + 9 * 3600 * 1000);
const today = jst.toISOString().slice(0, 10); // YYYY-MM-DD (JST)

const writeResult = (o) => fs.writeFileSync(RESULT, JSON.stringify(o));

const files = fs
  .readdirSync(ARTICLES_DIR)
  .filter((f) => f.endsWith(".ts"))
  .map((f) => path.join(ARTICLES_DIR, f));

// ───────────────────────────────────────────────────────────────
// 公開ペースのガード
// ワークフローの cron を高頻度(2時間おき)にしたため、本数の制御はここで行う。
// 基本は火・金(JST)に1本。GitHub の cron 遅延やスキップでその日に出せなかった場合は、
// 次の実行（翌日以降）が自動的に取りこぼしを拾う。1日に2本出ることはない。
// ───────────────────────────────────────────────────────────────
const TARGET_DAYS = [2, 5]; // 2=火, 5=金 (JST)
const publishedDates = [];
for (const file of files) {
  const src = fs.readFileSync(file, "utf8");
  if (/published\s*:\s*false/.test(src)) continue; // 下書きは対象外
  const d = (src.match(/date\s*:\s*["'`](\d{4}-\d{2}-\d{2})["'`]/) || [])[1];
  if (d && d <= today) publishedDates.push(d); // 未来日(下書き用)は無視
}
const lastPublished = publishedDates.sort().pop() || "0000-00-00";

// 今日を含めて直近の「公開予定日(火 or 金)」を求める
const dow = jst.getUTCDay(); // jst は UTC+9 を足した Date なので UTC曜日 = JST曜日
let back = 0;
while (!TARGET_DAYS.includes((dow - back + 7) % 7) && back < 7) back++;
const lastTarget = new Date(jst.getTime() - back * 86400000).toISOString().slice(0, 10);

if (lastPublished >= lastTarget) {
  writeResult({ published: false, reason: "not-due", lastPublished, lastTarget, today });
  console.log(`公開タイミングではありません（直近公開 ${lastPublished} / 対象日 ${lastTarget}）。`);
  process.exit(0);
}
console.log(`公開対象日: ${lastTarget}（直近公開 ${lastPublished}） -> 公開に進みます`);

const drafts = [];
for (const file of files) {
  const src = fs.readFileSync(file, "utf8");
  const isDraft = /published\s*:\s*false/.test(src);
  if (!isDraft) continue;
  const slug = (src.match(/slug\s*:\s*["'`]([^"'`]+)["'`]/) || [])[1] || "";
  const title = (src.match(/title\s*:\s*["'`]([^"'`]+)["'`]/) || [])[1] || slug;
  const order = Number((src.match(/queueOrder\s*:\s*(\d+)/) || [])[1] ?? 9999);
  const coverPrompt = (src.match(/coverPrompt\s*:\s*["'`]([^"'`]+)["'`]/) || [])[1] || "";
  const emph = (src.match(/emph\s*:\s*["'`]([^"'`]+)["'`]/) || [])[1] || "";
  drafts.push({ file, src, slug, title, order, coverPrompt, emph });
}

if (drafts.length === 0) {
  writeResult({ published: false, reason: "empty-queue" });
  console.log("キューに下書きがありません。公開なし。");
  process.exit(0);
}

drafts.sort((a, b) => a.order - b.order || a.file.localeCompare(b.file));
const pick = drafts[0];

// published: false -> true、date -> 本日(JST)
let out = pick.src.replace(/published\s*:\s*false/, "published: true");
if (/date\s*:\s*["'`][^"'`]*["'`]/.test(out)) {
  out = out.replace(/date\s*:\s*["'`][^"'`]*["'`]/, `date: "${today}"`);
} else {
  // date が無い場合は title 行の後ろに差し込む（通常は存在する）
  out = out.replace(/(title\s*:\s*["'`][^"'`]*["'`]\s*,)/, `$1\n  date: "${today}",`);
}
// cover（アイキャッチ）が未設定なら設定。実画像はワークフローの gen-eyecatch.py が生成する。
if (!/cover\s*:/.test(out)) {
  const coverLine = `  cover: "/blog/assets/${pick.slug}.png",`;
  if (/author\s*:\s*["'`][^"'`]*["'`]\s*,/.test(out)) {
    out = out.replace(/(author\s*:\s*["'`][^"'`]*["'`]\s*,)/, `$1\n${coverLine}`);
  } else {
    out = out.replace(/(date\s*:\s*["'`][^"'`]*["'`]\s*,)/, `$1\n${coverLine}`);
  }
}

const url = `${BASE}/blog/${encodeURIComponent(pick.slug)}`;
if (DRY) {
  console.log(`[dry] 公開対象: ${pick.slug} (order=${pick.order}) -> date ${today}`);
  writeResult({ published: false, reason: "dry-run", slug: pick.slug, title: pick.title, url });
  process.exit(0);
}

fs.writeFileSync(pick.file, out);
writeResult({
  published: true,
  slug: pick.slug,
  title: pick.title,
  url,
  date: today,
  coverPrompt: pick.coverPrompt,
  emph: pick.emph,
});
console.log(`公開: ${pick.title} (${pick.slug}) -> ${url}`);
