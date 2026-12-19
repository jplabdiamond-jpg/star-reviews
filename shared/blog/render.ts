// コラムの共通レンダラ（SSR）。黒×黄エディトリアルで、サイト全体のトーンに合わせる。
// JSを実行しないクローラ・生成AIでも本文・JSON-LDが読めるよう全てサーバー描画する。
import type { BlogPost } from "./types";
import type { LandingPage } from "../lp/pages";
import { landingForPost, USE_CASE_PAGES, COMPARE_PAGE } from "../lp/pages";

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function htmlResponse(html: string, status = 200): Response {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=300, s-maxage=3600",
    },
  });
}

export function formatDateJa(d: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!m) return d;
  return `${m[1]}年${Number(m[2])}月${Number(m[3])}日`;
}

function readingMinutes(html: string): number {
  const text = html.replace(/<[^>]+>/g, "");
  // 日本語は文字数ベース（約500字/分）
  return Math.max(1, Math.round(text.length / 500));
}

const STYLE = `
:root{--paper:#fffdf5;--panel:#fff;--ink:#1c1a12;--ink-soft:#413d30;--muted:#7c7563;
  --sun:#ffc62b;--sun-deep:#eaa400;--sun-soft:#ffe7a0;--mark:#ffd84d;--line:#ece3cf;--line-strong:#e0d4b6;--ok:#1c7d52;
  --disp:"Space Grotesk",system-ui,sans-serif;
  --jp:"Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP",system-ui,sans-serif}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--jp);line-height:1.85;
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;word-break:auto-phrase}
a{color:inherit}
.wrap{max-width:760px;margin:0 auto;padding:0 22px}
.wide{max-width:1080px}
@media(max-width:640px){.wrap{padding:0 15px}}
header{position:sticky;top:0;z-index:40;background:rgba(255,253,245,.9);
  backdrop-filter:saturate(1.3) blur(8px);border-bottom:1px solid var(--line)}
header .in{display:flex;justify-content:space-between;align-items:center;height:62px;gap:20px}
.brand{display:inline-flex;align-items:center;text-decoration:none}
.brand-logo{height:40px;width:auto;max-width:56vw;display:block}
.nav-links{display:flex;gap:24px;align-items:center}
.nav-links a{font-size:14px;font-weight:700;text-decoration:none;color:var(--ink-soft)}
.nav-links a:hover{color:var(--ink)}
@media(max-width:720px){.nav-links{display:none}}
.nav-login{font-weight:700;font-size:14px;text-decoration:none;padding:9px 16px;border-radius:999px;
  border:1.5px solid var(--ink);color:var(--ink);white-space:nowrap}
.nav-login:hover{background:var(--ink);color:#fff}
.crumbs{font-size:12.5px;color:var(--muted);margin:26px 0 0}
.crumbs a{text-decoration:none;color:var(--muted)}
.crumbs a:hover{color:var(--ink)}
.eyebrow{font-family:var(--disp);font-weight:700;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--sun-deep);margin:0}
h1.post-title{font-family:var(--disp);font-weight:700;font-size:clamp(27px,4.4vw,40px);line-height:1.22;letter-spacing:-.01em;margin:10px 0 14px}
.post-meta{display:flex;flex-wrap:wrap;gap:12px;align-items:center;font-size:13px;color:var(--muted);margin:0 0 6px}
.tags{display:flex;flex-wrap:wrap;gap:7px;margin:14px 0 0}
.tags span{font-size:12px;font-weight:700;color:var(--ink-soft);background:var(--sun-soft);border:1px solid var(--line-strong);border-radius:999px;padding:4px 11px}
.cover{width:100%;border-radius:16px;border:1px solid var(--line);margin:22px 0 0;display:block}
article.body{margin:30px 0 0;font-size:16.5px;color:var(--ink-soft);max-width:100%;overflow-wrap:break-word}
article.body img{max-width:100%;height:auto;border-radius:12px}
article.body h2{font-family:var(--disp);font-weight:700;font-size:23px;color:var(--ink);line-height:1.35;margin:42px 0 14px;padding-top:6px;border-top:2px solid var(--ink)}
article.body h3{font-weight:700;font-size:18px;color:var(--ink);margin:30px 0 10px}
article.body p{margin:0 0 18px}
article.body a{color:var(--sun-deep);font-weight:700;text-decoration:underline;text-underline-offset:2px}
article.body ul,article.body ol{margin:0 0 18px;padding-left:1.3em}
article.body li{margin:0 0 8px}
article.body strong{color:var(--ink);font-weight:700}
article.body .mark{background:linear-gradient(transparent 58%,var(--mark) 58% 92%,transparent 92%);padding:0 .08em}
article.body .tbl{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;margin:0 0 22px}
article.body table{width:100%;border-collapse:collapse;font-size:14.5px}
@media(max-width:560px){article.body .tbl table{min-width:460px}}
article.body th,article.body td{border:1px solid var(--line-strong);padding:10px 12px;text-align:left;vertical-align:top}
article.body thead th{background:var(--ink);color:#fff;font-weight:700}
article.body tbody th{background:var(--sun-soft);font-weight:700;color:var(--ink)}
article.body blockquote{margin:0 0 20px;padding:14px 18px;background:#fff;border-left:4px solid var(--sun);border-radius:0 12px 12px 0;color:var(--ink-soft)}
.lead-answer{margin:22px 0 4px;padding:18px 20px;background:#fff;border:1px solid var(--line-strong);border-left:5px solid var(--sun);border-radius:0 14px 14px 0;box-shadow:0 6px 18px rgba(60,46,12,.05)}
.lead-answer .k{display:inline-block;font-family:var(--disp);font-weight:700;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--sun-deep);margin:0 0 6px}
.lead-answer p{margin:0;font-size:16px;font-weight:700;color:var(--ink);line-height:1.8}
.faq{margin:46px 0 0;border-top:2px solid var(--ink);padding-top:22px}
.faq h2{font-family:var(--disp);font-weight:700;font-size:22px;color:var(--ink);margin:0 0 16px}
.faq details{border:1px solid var(--line-strong);border-radius:12px;background:#fff;margin:0 0 10px;overflow:hidden}
.faq summary{list-style:none;cursor:pointer;padding:15px 18px;font-weight:700;font-size:15.5px;color:var(--ink);display:flex;justify-content:space-between;gap:12px;align-items:center}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"＋";color:var(--sun-deep);font-weight:700;flex:none}
.faq details[open] summary::after{content:"−"}
.faq summary:hover{color:var(--sun-deep)}
.faq .a{padding:0 18px 16px;color:var(--ink-soft);font-size:15px;line-height:1.85}
.cta-box{margin:40px 0 0;padding:26px 24px;background:var(--ink);border-radius:18px;color:#fff;text-align:center}
.cta-box h3{font-family:var(--disp);font-size:20px;margin:0 0 8px;color:#fff;border:0}
.cta-box p{color:#cfc8b6;font-size:14.5px;margin:0 0 16px}
.cta-box a{display:inline-block;background:var(--sun);color:var(--ink);font-weight:800;text-decoration:none;padding:12px 26px;border-radius:999px}
.rel{margin:46px 0 0;border-top:1px solid var(--line);padding-top:22px}
.rel h2{font-family:var(--disp);font-size:16px;margin:0 0 14px}
.rel a{display:block;text-decoration:none;color:var(--ink);font-weight:700;padding:11px 0;border-bottom:1px solid var(--line)}
.rel a:hover{color:var(--sun-deep)}
.rel small{display:block;color:var(--muted);font-weight:400;font-size:12.5px;margin-top:3px}
.guide-link{display:flex;gap:14px;align-items:center;margin:28px 0 0;padding:16px 18px;background:#fff;border:1.5px solid var(--ink);border-radius:14px;text-decoration:none;color:var(--ink);box-shadow:4px 4px 0 var(--sun);transition:.15s}
.guide-link:hover{transform:translate(-1px,-1px);box-shadow:5px 5px 0 var(--sun)}
.guide-link .k{flex:none;font-family:var(--disp);font-weight:700;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);background:var(--sun);border-radius:999px;padding:4px 10px}
.guide-link b{display:block;font-size:15px;line-height:1.5}
.guide-link small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}
.uc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;margin:26px 0 0}
.uc-card{display:block;text-decoration:none;color:var(--ink);background:#fff;border:1px solid var(--line-strong);border-radius:15px;padding:20px 18px;transition:.15s}
.uc-card:hover{border-color:var(--ink);transform:translateY(-2px)}
.uc-card .k{font-family:var(--disp);font-weight:700;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--sun-deep)}
.uc-card h2{font-size:17px;line-height:1.45;margin:6px 0 6px;font-family:var(--jp)}
.uc-card p{font-size:13.5px;color:var(--ink-soft);margin:0;line-height:1.7}
@media(prefers-reduced-motion:reduce){.guide-link:hover,.uc-card:hover{transform:none}}
/* 一覧 */
.list-head{margin:30px 0 4px}
.list-head h1{font-family:var(--disp);font-size:clamp(26px,4vw,36px);margin:8px 0 8px}
.list-head p{color:var(--muted);margin:0}
.cards{display:grid;gap:18px;margin:28px 0 0}
.card{display:block;text-decoration:none;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:22px 22px;transition:.15s;box-shadow:0 6px 20px rgba(60,46,12,.05)}
.card:hover{border-color:var(--line-strong);transform:translateY(-2px);box-shadow:0 12px 30px rgba(60,46,12,.09)}
.card-cover{width:100%;aspect-ratio:1200/630;object-fit:cover;border-radius:11px;border:1px solid var(--line);display:block;margin:0 0 14px;background:var(--ink)}
.card .date{font-size:12.5px;color:var(--muted)}
.card h2{font-family:var(--disp);font-size:19px;line-height:1.35;margin:7px 0 8px}
.card p{font-size:14px;color:var(--ink-soft);margin:0}
footer{background:#1c1a12;color:#cfc8b6;border-radius:18px;display:flex;flex-direction:column;align-items:center;gap:13px;text-align:center;padding:30px 24px;margin:48px auto 32px;max-width:1080px}
footer .footer-logo{height:44px;width:auto}
footer a{color:#e7e1d0;text-decoration:none}
footer a:hover{color:#fff}
footer nav{display:flex;flex-wrap:wrap;gap:15px;justify-content:center}
footer span{color:#cfc8b6;font-size:13px}
@media(prefers-reduced-motion:reduce){.card:hover{transform:none}}
`;

function head(opts: {
  title: string;
  desc: string;
  canonical: string;
  ogType: string;
  image: string;
  jsonLd: string[];
}): string {
  const { title, desc, canonical, ogType, image, jsonLd } = opts;
  return `<!doctype html><html lang="ja"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<meta name="theme-color" content="#1c1a12">
<link rel="canonical" href="${escapeHtml(canonical)}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="star-reviews">
<meta property="og:locale" content="ja_JP">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(desc)}">
<meta property="og:url" content="${escapeHtml(canonical)}">
<meta property="og:image" content="${escapeHtml(image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(desc)}">
<meta name="twitter:image" content="${escapeHtml(image)}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
<style>${STYLE}</style>
${jsonLd.map((j) => `<script type="application/ld+json">${j.replace(/</g, "\\u003c")}</script>`).join("\n")}
</head><body>`;
}

const HEADER = `<header><div class="wrap wide in">
  <a class="brand" href="/"><img src="/logo.png" alt="STAR REVIEWS" class="brand-logo"></a>
  <nav class="nav-links">
    <a href="/">ホーム</a>
    <a href="/blog">コラム</a>
    <a href="/plans">料金</a>
    <a href="/guide">使い方ガイド</a>
  </nav>
  <a class="nav-login" href="/#auth">無料ではじめる</a>
</div></header>`;

const FOOTER = `<footer>
  <a class="brand" href="/"><img src="/logo-white.png" alt="STAR REVIEWS" class="footer-logo"></a>
  <nav>
    <a href="/">ホーム</a><a href="/blog">コラム</a><a href="/plans">プランの詳細</a>
    <a href="/guide">使い方ガイド</a><a href="/for">業種別の使い方</a><a href="/compare">ツール比較</a><a href="/#faq">よくある質問</a>
    <a href="/tokushoho">特定商取引法</a><a href="/privacy">プライバシー</a><a href="/terms">利用規約</a>
  </nav>
  <span>© 2026 star-reviews</span>
</footer></body></html>`;

// 汎用タグ（ほぼ全記事に付く）は関連度の重みを下げる
const GENERIC_TAGS = new Set(["お客様の声", "口コミ", "レビュー", "クチコミ"]);

// タグのゆるいグループ（同じグループのタグ同士は半分の関連度として数える）
const TAG_GROUPS: string[][] = [
  ["埋め込み", "レビュー掲載", "構造化データ", "SEO", "リッチリザルト", "星評価", "STUDIO", "WordPress", "ペライチ", "ハウツー", "Google口コミ", "Googleクチコミ", "Googleビジネスプロフィール", "MEO"],
  ["集め方", "アンケート", "テンプレート", "質問例", "匿名", "口コミ収集", "増やす", "購入後フォロー"],
  ["ステマ規制", "景品表示法", "広告規制"],
  ["美容室", "サロン", "飲食店", "整体院", "治療院", "EC", "ネットショップ", "士業", "コンサル"],
  ["導入事例", "インタビュー", "BtoB", "動画レビュー", "UGC", "活用"],
  ["ツール比較", "レビュー収集", "無料"],
];
const groupOf = (t: string): number => TAG_GROUPS.findIndex((g) => g.includes(t));

// 関連記事：タグの重なり（同じタグ=1、同じグループ=0.5、汎用タグ=0.3）で関連度を出し、同点は新しい順。最大4本。
export function relatedPosts(current: { slug: string; tags?: string[] }, all: BlogPost[], limit = 4): BlogPost[] {
  const mineTags = current.tags || [];
  const mine = new Set(mineTags);
  const mineGroups = new Set(mineTags.map(groupOf).filter((g) => g >= 0));
  return all
    .filter((p) => p.slug !== current.slug)
    .map((p) => {
      let score = 0;
      const seenGroups = new Set<number>();
      for (const t of p.tags || []) {
        if (mine.has(t)) score += GENERIC_TAGS.has(t) ? 0.3 : 1;
        else {
          const g = groupOf(t);
          if (g >= 0 && mineGroups.has(g) && !seenGroups.has(g)) {
            seenGroups.add(g);
            score += 0.5; // 同じグループは1記事につき1回だけ数える
          }
        }
      }
      return { p, score };
    })
    .sort((a, b) => b.score - a.score || (a.p.date < b.p.date ? 1 : a.p.date > b.p.date ? -1 : 0))
    .slice(0, limit)
    .map((x) => x.p);
}

function relLinks(posts: BlogPost[], heading: string): string {
  if (!posts.length) return "";
  return (
    `<nav class="rel" aria-label="${escapeHtml(heading)}"><h2>${escapeHtml(heading)}</h2>` +
    posts
      .map(
        (p) =>
          `<a href="/blog/${encodeURIComponent(p.slug)}">${escapeHtml(p.title)}<small>${escapeHtml(
            p.description.slice(0, 54)
          )}…</small></a>`
      )
      .join("") +
    `</nav>`
  );
}

function relatedBlock(current: BlogPost, all: BlogPost[]): string {
  return relLinks(relatedPosts(current, all), "関連記事");
}

// 記事に近い「使い方・機能」ページへのリンク（業種別ガイド／比較／料金）
function guideLink(post: BlogPost): string {
  const lp = landingForPost(post.slug, post.tags || []);
  if (lp) {
    return `<a class="guide-link" href="${lp.path}"><span class="k">guide</span><span><b>${escapeHtml(
      lp.navLabel
    )}向け：star-reviews での具体的な進め方</b><small>${escapeHtml(lp.description.slice(0, 60))}…</small></span></a>`;
  }
  const t = (post.tags || []).join(" ");
  if (/埋め込み|WordPress|STUDIO|構造化|SEO/.test(t)) {
    return `<a class="guide-link" href="/guide"><span class="k">guide</span><span><b>使い方ガイド：タグ1行でサイトに声を載せる手順</b><small>埋め込みタグの貼り方、見た目のカスタマイズ、レビューページの公開方法をまとめています。</small></span></a>`;
  }
  return `<a class="guide-link" href="/plans"><span class="k">plans</span><span><b>プランの詳細：無料でできること・有料でできること</b><small>Free・Starter・Pro の機能を、画面イメージつきで比べられます。</small></span></a>`;
}

export function renderArticle(post: BlogPost, all: BlogPost[], base: string): string {
  const canonical = `${base}/blog/${encodeURIComponent(post.slug)}`;
  const image = post.cover ? `${base}${post.cover}` : `${base}/og.png`;
  const author = post.author || "star-reviews 編集部";
  const ld = [
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.updated || post.date,
      inLanguage: "ja",
      image: image,
      author: { "@type": "Organization", name: author, url: `${base}/` },
      publisher: {
        "@type": "Organization",
        name: "star-reviews",
        logo: { "@type": "ImageObject", url: `${base}/logo.png` },
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    }),
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ホーム", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "コラム", item: `${base}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: canonical },
      ],
    }),
  ];
  // FAQ があれば FAQPage 構造化データを追加（AI検索・リッチリザルト用。可視FAQと同一文面）
  if (post.faq?.length) {
    ld.push(
      JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      })
    );
  }
  const tags = post.tags?.length
    ? `<div class="tags">${post.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}</div>`
    : "";
  const cover = post.cover
    ? `<img class="cover" src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.title)}" loading="lazy">`
    : "";
  const updated =
    post.updated && post.updated !== post.date ? ` ・ 更新 ${formatDateJa(post.updated)}` : "";
  const lead = post.lead
    ? `<div class="lead-answer"><span class="k">結論</span><p>${escapeHtml(post.lead)}</p></div>`
    : "";
  const faq = post.faq?.length
    ? `<section class="faq"><h2>よくある質問</h2>${post.faq
        .map(
          (f) =>
            `<details><summary>${escapeHtml(f.q)}</summary><div class="a">${escapeHtml(f.a)}</div></details>`
        )
        .join("")}</section>`
    : "";

  return (
    head({ title: `${post.title}｜star-reviews コラム`, desc: post.description, canonical, ogType: "article", image, jsonLd: ld }) +
    HEADER +
    `<main class="wrap">
      <nav class="crumbs"><a href="/">ホーム</a> › <a href="/blog">コラム</a> › ${escapeHtml(post.title)}</nav>
      <p class="eyebrow">column</p>
      <h1 class="post-title">${escapeHtml(post.title)}</h1>
      <div class="post-meta"><time datetime="${post.date}">${formatDateJa(post.date)}${updated}</time><span>${escapeHtml(
        author
      )}</span><span>約${readingMinutes(post.bodyHtml)}分で読めます</span></div>
      ${tags}
      ${lead}
      ${cover}
      <article class="body">${post.bodyHtml
        .replace(/<table>/g, '<div class="tbl"><table>')
        .replace(/<\/table>/g, "</table></div>")}</article>
      ${faq}
      ${guideLink(post)}
      <div class="cta-box">
        <h3>お客様の声を、集めて・貼るだけ。</h3>
        <p>匿名OK・返礼コードで集まる。無料プランはカード登録不要です。</p>
        <a href="/#auth">無料ではじめる</a>
      </div>
      ${relatedBlock(post, all)}
    </main>` +
    FOOTER
  );
}

export function renderList(posts: BlogPost[], base: string): string {
  const canonical = `${base}/blog`;
  const ld = [
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Blog",
      "@id": `${canonical}#blog`,
      name: "star-reviews コラム",
      description: "お客様の声・レビューの集め方、サイトへの掲載・埋め込み、事例づくりの実践記事。",
      url: canonical,
      inLanguage: "ja",
      publisher: { "@type": "Organization", name: "star-reviews", url: `${base}/` },
      blogPost: posts.map((p) => ({
        "@type": "BlogPosting",
        headline: p.title,
        datePublished: p.date,
        url: `${base}/blog/${encodeURIComponent(p.slug)}`,
      })),
    }),
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ホーム", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "コラム", item: canonical },
      ],
    }),
  ];
  const cards = posts.length
    ? posts
        .map(
          (p) =>
            `<a class="card" href="/blog/${encodeURIComponent(p.slug)}">
          ${p.cover ? `<img class="card-cover" src="${escapeHtml(p.cover)}" alt="${escapeHtml(p.title)}" loading="lazy">` : ""}
          <span class="date">${formatDateJa(p.date)}</span>
          <h2>${escapeHtml(p.title)}</h2>
          <p>${escapeHtml(p.description)}</p>
        </a>`
        )
        .join("")
    : `<p style="color:var(--muted)">準備中です。もうすぐ最初の記事を公開します。</p>`;

  return (
    head({
      title: "コラム｜star-reviews",
      desc: "お客様の声・レビューの集め方、サイトへの掲載・埋め込み、事例づくりの実践記事をお届けします。",
      canonical,
      ogType: "website",
      image: `${base}/og.png`,
      jsonLd: ld,
    }) +
    HEADER +
    `<main class="wrap">
      <nav class="crumbs"><a href="/">ホーム</a> › コラム</nav>
      <div class="list-head">
        <p class="eyebrow">column</p>
        <h1>star-reviews コラム</h1>
        <p>お客様の声の集め方・見せ方、サイトへの埋め込み、事例づくりを実践目線で。</p>
      </div>
      <div class="cards">${cards}</div>
    </main>` +
    FOOTER
  );
}

// ───────── 業種別ガイド・比較ページ（/for/*, /compare） ─────────
export function renderLanding(page: LandingPage, posts: BlogPost[], base: string): string {
  const canonical = `${base}${page.path}`;
  const isUseCase = page.path.startsWith("/for/");
  const crumbs: { name: string; path: string }[] = [{ name: "ホーム", path: "/" }];
  if (isUseCase) crumbs.push({ name: "業種別の使い方", path: "/for" });
  crumbs.push({ name: page.navLabel, path: page.path });

  const ld: string[] = [
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      name: page.title,
      description: page.description,
      url: canonical,
      inLanguage: "ja",
      dateModified: page.updated,
      isPartOf: { "@type": "WebSite", name: "star-reviews", url: `${base}/` },
      publisher: { "@type": "Organization", name: "star-reviews", url: `${base}/`, logo: { "@type": "ImageObject", url: `${base}/logo.png` } },
    }),
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${base}${c.path}` })),
    }),
  ];
  if (page.faq?.length) {
    ld.push(
      JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: page.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      })
    );
  }

  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  const rel = page.relatedPosts.map((s) => bySlug.get(s)).filter((p): p is BlogPost => !!p);
  const faq = page.faq?.length
    ? `<section class="faq"><h2>よくある質問</h2>${page.faq
        .map((f) => `<details><summary>${escapeHtml(f.q)}</summary><div class="a">${escapeHtml(f.a)}</div></details>`)
        .join("")}</section>`
    : "";
  // 他の業種ページ・比較ページへの横リンク
  const siblings = [...USE_CASE_PAGES, COMPARE_PAGE].filter((p) => p.path !== page.path);
  const siblingNav =
    `<nav class="rel" aria-label="ほかのガイド"><h2>ほかのガイド</h2>` +
    siblings
      .map((p) => `<a href="${p.path}">${escapeHtml(p.navLabel)}<small>${escapeHtml(p.description.slice(0, 54))}…</small></a>`)
      .join("") +
    `<a href="/guide">使い方ガイド（埋め込み・レビューページの設定）<small>タグ1行での設置方法と、見た目のカスタマイズ。</small></a>` +
    `</nav>`;
  const cta = page.cta || { title: "お客様の声を、集めて・貼るだけ。", text: "無料プランはカード登録不要です。" };

  return (
    head({ title: page.title, desc: page.description, canonical, ogType: "website", image: `${base}/og.png`, jsonLd: ld }) +
    HEADER +
    `<main class="wrap">
      <nav class="crumbs">${crumbs
        .map((c, i) => (i === crumbs.length - 1 ? escapeHtml(c.name) : `<a href="${c.path}">${escapeHtml(c.name)}</a>`))
        .join(" › ")}</nav>
      <p class="eyebrow">${escapeHtml(page.eyebrow)}</p>
      <h1 class="post-title">${escapeHtml(page.title.replace(/｜star-reviews$/, ""))}</h1>
      <div class="post-meta"><span>star-reviews 編集部</span><time datetime="${page.updated}">更新 ${formatDateJa(page.updated)}</time></div>
      <div class="lead-answer"><span class="k">結論</span><p>${escapeHtml(page.lead)}</p></div>
      <article class="body">${page.bodyHtml}</article>
      ${faq}
      <div class="cta-box">
        <h3>${escapeHtml(cta.title)}</h3>
        <p>${escapeHtml(cta.text)}</p>
        <a href="/#auth">無料ではじめる</a>
      </div>
      ${relLinks(rel, "関連コラム")}
      ${siblingNav}
    </main>` +
    FOOTER
  );
}

export function renderUseCaseIndex(base: string): string {
  const canonical = `${base}/for`;
  const items = [...USE_CASE_PAGES, COMPARE_PAGE];
  const ld = [
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "業種別の使い方｜star-reviews",
      url: canonical,
      inLanguage: "ja",
      hasPart: items.map((p) => ({ "@type": "WebPage", name: p.title, url: `${base}${p.path}` })),
    }),
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ホーム", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "業種別の使い方", item: canonical },
      ],
    }),
  ];
  const cards = items
    .map(
      (p) => `<a class="uc-card" href="${p.path}"><span class="k">${escapeHtml(p.eyebrow)}</span><h2>${escapeHtml(
        p.navLabel
      )}</h2><p>${escapeHtml(p.description.slice(0, 70))}…</p></a>`
    )
    .join("");
  return (
    head({
      title: "業種別の使い方｜お客様の声の集め方・載せ方｜star-reviews",
      desc: "美容室・サロン、飲食店、士業・コンサルなど、業種ごとにお客様の声を集めてサイトに載せる具体的な進め方と、他のお客様の声ツールとの比較をまとめています。",
      canonical,
      ogType: "website",
      image: `${base}/og.png`,
      jsonLd: ld,
    }) +
    HEADER +
    `<main class="wrap">
      <nav class="crumbs"><a href="/">ホーム</a> › 業種別の使い方</nav>
      <div class="list-head">
        <p class="eyebrow">use cases</p>
        <h1>業種別の使い方</h1>
        <p>お願いのタイミング、依頼文の例、載せる場所まで。業種ごとの進め方をまとめました。</p>
      </div>
      <div class="uc-grid">${cards}</div>
      <a class="guide-link" href="/guide"><span class="k">guide</span><span><b>使い方ガイド：タグ1行でサイトに声を載せる手順</b><small>埋め込みタグの貼り方、見た目のカスタマイズ、レビューページの公開方法。</small></span></a>
    </main>` +
    FOOTER
  );
}
