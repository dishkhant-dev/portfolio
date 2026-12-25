"use client";

import { type SubmitEvent, useState } from "react";
import { profile } from "@/content/profile";
import { signals } from "@/world/signals";

type State = "ready" | "sending" | "sent" | "failed";

export function ContactForm() {
  const [state, setState] = useState<State>("ready");
  const [mail, setMail] = useState("");
  const [copied, setCopied] = useState(false);

  async function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState("sending");
    setCopied(false);
    const done = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(fields),
    }).then(
      (response) => response.ok,
      () => false,
    );
    if (done) {
      signals.sentAt = performance.now();
      form.reset();
      setState("sent");
      return;
    }
    const { name, email, subject, message } = fields;
    setMail(
      `mailto:${profile.email}?subject=${encodeURIComponent(subject ?? "")}&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`,
    );
    setState("failed");
  }

  return (
    <form onSubmit={send}>
      <label>
        Your name
        <input id="name" name="name" autoComplete="name" required maxLength={100} />
      </label>
      <label>
        Your email
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} />
      </label>
      <label className="full">
        Subject
        <input id="subject" name="subject" required maxLength={150} />
      </label>
      <label className="full">
        Message
        <textarea id="message" name="message" required maxLength={5000} rows={5} />
      </label>
      {/* People never see this field. Only bots fill it in. */}
      <label className="hidden" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <button type="submit" className="button" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
      <p role="status" className="full">
        {state === "sent" && `Your message is on its way. ${profile.reply}`}
        {state === "failed" && "Your message was not sent. Nothing is lost, so you can:"}
      </p>
      {state === "failed" && (
        <p className="full rescue">
          <a className="button quiet" href={mail}>
            Open it in your email app
          </a>
          <button
            type="button"
            className="button quiet"
            onClick={() =>
              navigator.clipboard?.writeText(profile.email).then(
                () => setCopied(true),
                () => setCopied(false),
              )
            }
          >
            {copied ? "Email address copied" : "Copy my email address"}
          </button>
        </p>
      )}
    </form>
  );
}
