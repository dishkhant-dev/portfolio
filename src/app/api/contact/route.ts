import { profile } from "@/content/profile";

const LIMITS = { name: 100, email: 200, subject: 150, message: 5000 };

/** Sends the contact form to my inbox through Resend. Needs RESEND_API_KEY. */
export async function POST(request: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ error: "Email is not set up" }, { status: 503 });
  // Only this site may use the form.
  const origin = request.headers.get("origin")?.replace(/^https?:\/\//, "");
  if (!origin || origin !== request.headers.get("host")) {
    return Response.json({ error: "Not allowed" }, { status: 403 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "Not a message" }, { status: 400 });
  }
  const values = body as Record<string, unknown>;
  // A bot filled in the hidden field. Let it think that it worked.
  if (values.company) return Response.json({ ok: true });

  const fields = { name: "", email: "", subject: "", message: "" };
  for (const field of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    const value = values[field];
    if (typeof value !== "string" || !value.trim() || value.length > LIMITS[field]) {
      return Response.json({ error: `Check the ${field}` }, { status: 400 });
    }
    fields[field] = field === "message" ? value.trim() : value.replace(/\s+/g, " ").trim();
  }
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(fields.email)) {
    return Response.json({ error: "Check the email" }, { status: 400 });
  }

  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
      to: profile.email,
      reply_to: fields.email,
      subject: `Portfolio: ${fields.subject}`,
      text: `${fields.message}\n\nFrom ${fields.name}, ${fields.email}`,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!sent?.ok) {
    console.error("Contact email failed", sent?.status ?? "no answer");
    return Response.json({ error: "Could not send" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
