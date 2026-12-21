"use client";

import { useState } from "react";

/**
 * The lead form.
 *
 * It asks for one thing, says what happens to it, and never claims an email was
 * sent when the deployment cannot send one. The reply from the server decides
 * the message: `emailed` is the provider's answer, not the app's hope.
 *
 * The `company` field is the honeypot. It is off screen for a person and
 * visible to a script that fills every input it finds.
 */
export function LeadCapture({
  reportUrl,
  savingsPerMonth,
}: {
  /** A string from a server page, or a function when the URL is built in the browser. */
  reportUrl: string | (() => string);
  savingsPerMonth: number;
}) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    setMessage("");

    try {
      const url = typeof reportUrl === "function" ? reportUrl() : reportUrl;
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, reportUrl: url, savingsPerMonth, company }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        emailed?: boolean;
        deliveryLimited?: boolean;
        reason?: string;
      };

      if (!response.ok || !payload.ok) {
        setState("error");
        setMessage(
          payload.reason === "rate_limited"
            ? "That address has asked for the report a few times already. Try again in an hour."
            : payload.reason === "bad_email"
              ? "That does not look like an email address. Check it and try again."
              : "Something went wrong on our side. Your report link above still works.",
        );
        return;
      }

      setState("done");
      setMessage(
        payload.emailed
          ? "Saved, and sent. Check your inbox."
          : payload.deliveryLimited
            ? "Saved. Email delivery is not enabled in this deployment, so the link is the one on this page. Copy it or use the share button."
            : "Saved. The email did not go out, but your link above works.",
      );
    } catch {
      setState("error");
      setMessage("The request did not get through. Your report link above still works.");
    }
  }

  return (
    <section aria-labelledby="keep" className="mt-10 rounded-xl border border-line bg-white p-5">
      <h2 id="keep" className="text-lg font-semibold tracking-tight">
        Keep this report
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        One email, with the link to this report. No account, no newsletter, and the address is never shown on the
        report itself.
      </p>

      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="lead-email" className="sr-only">
          Email address
        </label>
        <input
          id="lead-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@company.com"
          className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent sm:max-w-xs"
        />
        <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
          <label htmlFor="lead-company">Company</label>
          <input
            id="lead-company"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={state === "sending"}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-60"
        >
          {state === "sending" ? "Sending…" : "Email me the link"}
        </button>
      </form>

      {message ? (
        <p
          role="status"
          className={`mt-3 text-sm leading-relaxed ${state === "error" ? "text-ink" : "text-accent"}`}
        >
          {message}
        </p>
      ) : null}

      <p className="mt-3 text-xs leading-relaxed text-muted">
        The address is stored so the report can be sent, and nothing else is stored about you. The link above works
        for anyone you share it with.
      </p>
    </section>
  );
}
