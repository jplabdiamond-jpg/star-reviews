// GET /compare  お客様の声ツールの比較ページ（SSR）
import type { Env } from "../shared/types";
import { publishedPosts } from "../shared/blog/posts";
import { COMPARE_PAGE } from "../shared/lp/pages";
import { renderLanding, htmlResponse } from "../shared/blog/render";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const base = (env.PUBLIC_BASE_URL || new URL(request.url).origin).replace(/\/+$/, "");
  return htmlResponse(renderLanding(COMPARE_PAGE, publishedPosts(), base), 200);
};
