// GET /for  業種別の使い方（一覧）
import type { Env } from "../../shared/types";
import { renderUseCaseIndex, htmlResponse } from "../../shared/blog/render";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const base = (env.PUBLIC_BASE_URL || new URL(request.url).origin).replace(/\/+$/, "");
  return htmlResponse(renderUseCaseIndex(base), 200);
};
