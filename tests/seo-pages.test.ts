// 業種別ガイド・比較ページ・コラム記事の SSR 出力チェック（JSON-LD の構文、内部リンク切れ）
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { publishedPosts } from "../shared/blog/posts";
import { ALL_LANDING_PAGES } from "../shared/lp/pages";
import { renderLanding, renderUseCaseIndex, renderArticle, relatedPosts } from "../shared/blog/render";

const BASE = "https://star-reviews.net";
const posts = publishedPosts();
const STATIC = new Set(["/", "/plans", "/guide", "/blog", "/for", "/compare", "/tokushoho", "/privacy", "/terms"]);

function knownPath(path: string): boolean {
  const p = path.split("#")[0].split("?")[0] || "/";
  if (STATIC.has(p)) return true;
  if (p.startsWith("/blog/")) return posts.some((x) => `/blog/${x.slug}` === p);
  if (ALL_LANDING_PAGES.some((l) => l.path === p)) return true;
  // 静的アセット
  return existsSync(`public${p}`);
}

function check(html: string) {
  const lds = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  expect(lds.length).toBeGreaterThan(0);
  for (const j of lds) expect(() => JSON.parse(j)).not.toThrow();
  const hrefs = [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
  const bad = hrefs.filter((h) => !knownPath(h));
  expect(bad).toEqual([]);
}

describe("landing pages", () => {
  it("render with valid JSON-LD and no broken internal links", () => {
    for (const lp of ALL_LANDING_PAGES) check(renderLanding(lp, posts, BASE));
    check(renderUseCaseIndex(BASE));
  });
  it("body text is substantial", () => {
    for (const lp of ALL_LANDING_PAGES) {
      const text = lp.bodyHtml.replace(/<[^>]+>/g, "").replace(/\s+/g, "");
      expect(text.length).toBeGreaterThan(1800);
    }
  });
});

describe("blog articles", () => {
  it("render with related posts and no broken internal links", () => {
    for (const p of posts) {
      const html = renderArticle(p, posts, BASE);
      check(html);
      expect(relatedPosts(p, posts).length).toBeGreaterThan(0);
    }
  });
});

describe("homepage", () => {
  it("links resolve", () => {
    const html = readFileSync("public/index.html", "utf8");
    const hrefs = [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]).filter((h) => !h.startsWith("/api/"));
    expect(hrefs.filter((h) => !knownPath(h))).toEqual([]);
  });
});
