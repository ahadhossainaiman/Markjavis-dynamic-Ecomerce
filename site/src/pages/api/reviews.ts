// Visitor review submissions. A visitor can't write to the "reviews" collection directly (insert is
// admin-only), so this backend route checks the input and saves it with elevated permissions.
// Every submission is saved hidden (show: false); the owner approves it in the dashboard
// (CMS → Customer Reviews → tick "show").
// docs: https://dev.wix.com/docs/sdk/core-modules/essentials/auth
// docs: https://dev.wix.com/docs/sdk/business-solutions/data/items/insert.md
import type { APIRoute } from "astro";
import { auth } from "@wix/essentials";
import { items } from "@wix/data";

const LIMITS = { name: 60, town: 60, business: 80, product: 120, review: 1200 };

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, max) : "";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Please fill in the form again." }, 400);
  }

  // Honeypot: real visitors never see or fill this field.
  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true });

  const name = clean(body.name, LIMITS.name);
  const town = clean(body.town, LIMITS.town);
  const business = clean(body.business, LIMITS.business);
  const product = clean(body.product, LIMITS.product);
  const review = clean(body.review, LIMITS.review);
  const rating = Math.round(Number(body.rating));

  if (name.length < 2) return json({ ok: false, error: "Please add your name." }, 400);
  if (!(rating >= 1 && rating <= 5)) return json({ ok: false, error: "Please choose a star rating." }, 400);
  if (review.length < 10) return json({ ok: false, error: "Please write a few more words about your experience." }, 400);

  try {
    const insert = auth.elevate(items.insert);
    await insert("reviews", {
      name,
      town,
      business,
      product,
      review,
      rating,
      show: false,
      reviewDate: new Date(),
    });
    return json({ ok: true });
  } catch (err) {
    console.error("review submit failed", err);
    return json({ ok: false, error: "We couldn't send your review right now. Please try again later." }, 500);
  }
};
