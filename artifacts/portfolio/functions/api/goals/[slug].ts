import { causes } from "../../../src/constants/causes";
import { givenThisMonth, paidUntil, type Tip } from "../../lib/goals";

type Env = { PORTFOLIO_DB?: D1Database };

// The pages that show the counter are on other sites, so any origin may read it.
const answer = (body: unknown, status: number, cacheControl: string) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cacheControl,
      "access-control-allow-origin": "*",
    },
  });

/** `/api/goals/<slug>`: until when the gifts to a project last, what the next ones buy, and the goal of this month. */
export const onRequestGet: PagesFunction<Env, "slug"> = async ({ env, params }) => {
  const cause = causes.find(({ slug }) => slug === params.slug);
  if (!cause?.goal) return answer({ error: "no goal here" }, 404, "public, max-age=60");

  try {
    if (!env.PORTFOLIO_DB) throw new Error("no database bound");
    const { results } = await env.PORTFOLIO_DB.prepare("SELECT cents, days, counted_at FROM tips WHERE cause = ? ORDER BY counted_at")
      .bind(cause.slug)
      .all<Tip>();
    const until = paidUntil(results);
    const { usd, days } = cause.goal;
    const count = { slug: cause.slug, currency: "USD", goal: usd, days, active: until !== null, until, ...givenThisMonth(results) };
    return answer(count, 200, "public, max-age=60");
  } catch (error) {
    console.error("goal:", error);
    return answer({ error: "the count is not available" }, 503, "no-store");
  }
};
