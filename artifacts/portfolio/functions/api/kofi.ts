import { causes } from "../../src/constants/causes";

type Env = { PORTFOLIO_DB?: D1Database; KOFI_TOKEN_HEARTOPIA?: string; KOFI_TOKEN_JIKAN?: string };

/** What Ko-fi says of a payment, less what is not used here: the name, the e-mail and the message of who gave. */
interface Notice {
  verification_token?: unknown;
  kofi_transaction_id?: unknown;
  amount?: unknown;
  currency?: unknown;
}

// Each Ko-fi page signs its notices with a token of its own, so the token also says which project it is.
const PAGES = [
  ["heartopia", "KOFI_TOKEN_HEARTOPIA"],
  ["jikan", "KOFI_TOKEN_JIKAN"],
] as const;

// The id in every notice of the "Send test" buttons of Ko-fi.
const TEST_ID = "00000000-1111-2222-3333-444444444444";

const MAX_BYTES = 32 * 1024;

const refuse = (status: number, why: string) => {
  console.error("kofi:", why);
  return new Response(why, { status });
};

async function readNotice(request: Request): Promise<Notice | null> {
  try {
    const notice = JSON.parse(String((await request.formData()).get("data")));
    return notice && typeof notice === "object" ? notice : null;
  } catch {
    return null;
  }
}

/** Ko-fi calls this each time somebody gives. When the answer is not 200, it sends the same notice again. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return refuse(413, "too long");
  const notice = await readNotice(request);
  if (!notice) return refuse(400, "not a Ko-fi notice");

  const token = notice.verification_token;
  const page = PAGES.find(([, secret]) => env[secret] && env[secret] === token);
  if (!page) return refuse(403, "unknown token");

  const { kofi_transaction_id: id, amount, currency } = notice;
  if (id === TEST_ID) return new Response("test received");
  if (typeof id !== "string" || !id) return refuse(422, "no payment id");
  if (typeof amount !== "string" || !/^\d{1,6}(\.\d{1,2})?$/.test(amount)) return refuse(422, "amount not understood");
  // The goals are in dollars, the currency of both pages.
  if (currency !== "USD") return refuse(422, "not in dollars");

  const goal = causes.find(({ slug }) => slug === page[0])?.goal;
  if (!goal || !env.PORTFOLIO_DB) return refuse(503, "nowhere to count it");
  const cents = Math.round(Number(amount) * 100);
  await env.PORTFOLIO_DB.prepare("INSERT OR IGNORE INTO tips (id, cause, cents, days) VALUES (?, ?, ?, ?)")
    .bind(id, page[0], cents, (cents * goal.days) / (goal.usd * 100))
    .run();
  return new Response("counted");
};
