import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeD1 } from "../lib/d1Stub";
import { onRequestGet } from "./goals/[slug]";
import { onRequestPost } from "./kofi";

const TOKENS = { KOFI_TOKEN_HEARTOPIA: "token-of-heartopia", KOFI_TOKEN_JIKAN: "token-of-jikan" };

const gift = {
  verification_token: "token-of-jikan",
  message_id: "3a1fac0c-f960-4506-a60e-824979a74e74",
  timestamp: "2027-01-03T21:03:11Z",
  type: "Donation",
  is_public: true,
  from_name: "Somebody",
  message: "Thank you!",
  amount: "5.00",
  url: "https://ko-fi.com/Home/CoffeeShop?txid=x",
  email: "somebody@example.com",
  currency: "USD",
  is_subscription_payment: false,
  is_first_subscription_payment: false,
  kofi_transaction_id: "0c1f3a52-8a1b-4d0e-9d0c-5f6b7a8c9d10",
};

let db: ReturnType<typeof makeD1>;
beforeEach(() => {
  vi.useFakeTimers({ now: Date.parse("2027-03-01T00:00:00Z"), toFake: ["Date"] });
  db = makeD1();
  // SQLite has a clock of its own: this puts every gift on the date above.
  db.sqlite.exec("CREATE TRIGGER today AFTER INSERT ON tips BEGIN UPDATE tips SET counted_at = '2027-03-01T00:00:00.000Z' WHERE id = NEW.id; END");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => void vi.useRealTimers());

const send = (body: string, env: Record<string, unknown> = TOKENS, headers: Record<string, string> = {}) => {
  const request = new Request("https://x.test/api/kofi", {
    method: "POST",
    body,
    headers: { "content-type": "application/x-www-form-urlencoded", ...headers },
  });
  return onRequestPost({ request, env: { PORTFOLIO_DB: db, ...env } } as any);
};
const notify = (over: Record<string, unknown> = {}, env?: Record<string, unknown>) =>
  send(`data=${encodeURIComponent(JSON.stringify({ ...gift, ...over }))}`, env);
const goal = async (slug: string) => (await onRequestGet({ env: { PORTFOLIO_DB: db }, params: { slug } } as any)).json();
const kept = () => db.sqlite.prepare("SELECT id, cause, cents, days FROM tips").all();

describe("a gift on Ko-fi", () => {
  it("moves the counter of the page it was given on, and of no other", async () => {
    expect((await notify()).status).toBe(200);
    expect(await goal("jikan")).toMatchObject({ active: true, until: "2027-03-16T00:00:00.000Z" });
    expect(await goal("heartopia")).toMatchObject({ active: false, until: null });
  });

  it.each([
    ["jikan", "1.00", "2027-03-04T00:00:00.000Z"],
    ["jikan", "2.50", "2027-03-08T12:00:00.000Z"],
    ["heartopia", "1.00", "2027-03-04T00:00:00.000Z"],
    ["heartopia", "10.00", "2027-03-31T00:00:00.000Z"],
  ])("buys %s its share of days with US$ %s, with no goal to wait for", async (slug, amount, until) => {
    await notify({ verification_token: `token-of-${slug}`, amount });
    expect(await goal(slug)).toMatchObject({ active: true, until });
  });

  it("counts once when Ko-fi sends the same notice again", async () => {
    await notify();
    expect((await notify()).status).toBe(200);
    expect(kept()).toHaveLength(1);
  });

  it("counts the gift of every month as it comes", async () => {
    const monthly = { type: "Subscription", is_subscription_payment: true };
    await notify({ ...monthly, is_first_subscription_payment: true });
    await notify({ ...monthly, kofi_transaction_id: "the next month" });
    expect(await goal("jikan")).toMatchObject({ active: true, until: "2027-03-31T00:00:00.000Z" });
  });

  it("starts the goal of the next month from zero, and keeps the days that are paid", async () => {
    await notify({ amount: "15.00" });
    expect(await goal("jikan")).toMatchObject({ month: "2027-02", raised: 15, until: "2027-04-15T00:00:00.000Z" });
    vi.setSystemTime(Date.parse("2027-03-20T00:00:00Z"));
    expect(await goal("jikan")).toMatchObject({ month: "2027-03", raised: 0, until: "2027-04-15T00:00:00.000Z" });
  });

  it("leaves nothing here of who gave", async () => {
    await notify();
    expect(db.sqlite.prepare("SELECT * FROM tips WHERE cause = 'jikan'").all()).toEqual([
      { id: gift.kofi_transaction_id, cause: "jikan", cents: 500, days: 15, counted_at: "2027-03-01T00:00:00.000Z" },
    ]);
  });

  it("answers the test of Ko-fi without counting it", async () => {
    expect((await notify({ kofi_transaction_id: "00000000-1111-2222-3333-444444444444" })).status).toBe(200);
    expect(kept()).toEqual([]);
  });
});

describe("what is not a gift", () => {
  it.each([
    ["a token of nobody", { verification_token: "guess" }],
    ["no token", { verification_token: undefined }],
    ["an empty token", { verification_token: "" }],
  ])("refuses %s", async (_, over) => {
    expect((await notify(over)).status).toBe(403);
    expect(kept()).toEqual([]);
  });

  it("refuses everything while the site has no token", async () => {
    expect((await notify({ verification_token: undefined }, {})).status).toBe(403);
    expect((await notify({ verification_token: "" }, { KOFI_TOKEN_JIKAN: "" })).status).toBe(403);
  });

  it.each([
    ["an amount that is not a number", { amount: "a lot" }],
    ["a negative amount", { amount: "-5.00" }],
    ["another currency", { currency: "BRL" }],
    ["no payment id", { kofi_transaction_id: null }],
  ])("refuses %s", async (_, over) => {
    expect((await notify(over)).status).toBe(422);
    expect(kept()).toEqual([]);
  });

  it.each([
    ["a form without the notice", "hello=you"],
    ["a notice that is not JSON", "data=%7B"],
    ["a notice that is not an object", "data=7"],
  ])("refuses %s", async (_, body) => {
    expect((await send(body)).status).toBe(400);
  });

  it("refuses a body that is not a form", async () => {
    expect((await send("{}", TOKENS, { "content-type": "application/json" })).status).toBe(400);
  });

  it("does not read a body that is too long", async () => {
    expect((await send("data=7", TOKENS, { "content-length": "40005" })).status).toBe(413);
  });
});
