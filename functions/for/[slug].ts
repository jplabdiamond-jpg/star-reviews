// GET /for/:slug  業種別ガイド（SSR）
import type { Env } from "../../shared/types";
import { publishedPosts } from "../../shared/blog/posts";
import { findUseCase } from "../../shared/lp/pages";
import { renderLanding, renderUseCaseIndex, htmlResponse } from "../../shared/blog/render";

export const onRequestGet: PagesFunction<Env> = async ({ request, env, params }) => {
  const base = (env.PUBLIC_BASE_URL || new URL(request.url).origin).replace(/\/+$/, "");
  const raw = params.slug;
  const slug = Array.isArray(raw) ? raw[0] : raw;
  const page = slug ? findUseCase(decodeURIComponent(slug)) : null;
  // 無いページは一覧を404で返す（内部リンクを維持）
  if (!page) return htmlResponse(renderUseCaseIndex(base), 404);
  return htmlResponse(renderLanding(page, publishedPosts(), base), 200);
};
