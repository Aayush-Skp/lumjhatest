"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { requestAccountDeletion } from "@/app/actions";

/* ============================================================
   /delete-account form: email + optional note. The server action
   prefixes the note with "Request for deletion:" and stores it in
   contact_messages, where /admin/messages badges it.
   ============================================================ */

export default function DeleteAccountForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const result = await requestAccountDeletion(new FormData(form));
      if (!result.ok) {
        setError(result.message);
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setError("Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 text-center sm:p-8" role="status">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#527DFF] text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12.5 10 17 19 7" />
          </svg>
        </span>
        <p className="mt-4 text-lg font-extrabold text-ink">Request received</p>
        <p className="mt-1 text-[14px] text-subtle">
          We&apos;ll confirm by email once your account and its data have been deleted.
        </p>
      </div>
    );
  }

  const labelCls = "block text-[13px] font-semibold text-muted";
  const field =
    "mt-1.5 w-full rounded-lg border border-line bg-ink/[0.04] px-3.5 py-2.5 text-[14px] text-ink outline-none transition placeholder:text-subtle focus:border-[#527DFF] focus:ring-4 focus:ring-[#527DFF]/30";

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
      <label className={labelCls}>
        Account email
        <input
          name="email"
          type="email"
          required
          maxLength={200}
          autoComplete="email"
          placeholder="you@company.com"
          className={field}
        />
      </label>
      <label className={`mt-4 ${labelCls}`}>
        Message <span className="font-normal text-subtle">(optional)</span>
        <textarea
          name="message"
          rows={4}
          maxLength={1900}
          placeholder="Anything we should know, e.g. the workspace name"
          className={`${field} resize-none`}
        />
      </label>
      {/* honeypot: hidden from people, filled in by bots */}
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      {status === "error" && (
        <p className="mt-3 text-[13px] font-medium text-red-500" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#527DFF] px-7 py-3 text-[15px] font-semibold text-white transition hover:bg-[#3E63F2] disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" ? "Sending…" : "Request Deletion"}
      </button>
    </form>
  );
}
