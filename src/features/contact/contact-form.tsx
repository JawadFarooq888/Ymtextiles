"use client";

import { useActionState, useId } from "react";
import Link from "next/link";
import { MessageCircleIcon } from "lucide-react";
import { sendContactAction } from "@/features/contact/actions";

const FIELD =
  "w-full rounded-lg border border-input bg-white px-4 text-base text-brand-ink shadow-xs";

export function ContactForm({
  button,
  thanks,
  privacyNote,
}: {
  button: string;
  thanks: string;
  privacyNote: string;
}) {
  const [state, formAction, pending] = useActionState(sendContactAction, undefined);
  const id = useId();

  if (state?.ok) {
    return (
      <p role="status" className="rounded-xl bg-white p-6 text-center text-brand-ink shadow-sm">
        {thanks}
      </p>
    );
  }

  return (
    <form action={formAction} className="grid gap-3">
      <label className="grid gap-1 text-brand-azure-dark" htmlFor={`${id}-name`}>
        Name
        <input
          id={`${id}-name`}
          name="name"
          required
          maxLength={80}
          autoComplete="name"
          placeholder="Name"
          defaultValue={state?.values?.name}
          className={`${FIELD} h-12`}
        />
      </label>
      <label className="grid gap-1 text-brand-azure-dark" htmlFor={`${id}-email`}>
        Email
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email"
          defaultValue={state?.values?.email}
          className={`${FIELD} h-12`}
        />
      </label>
      <label className="grid gap-1 text-brand-azure-dark" htmlFor={`${id}-message`}>
        Message
        <textarea
          id={`${id}-message`}
          name="message"
          required
          rows={5}
          maxLength={1500}
          placeholder="Message"
          defaultValue={state?.values?.message}
          className={`${FIELD} py-3`}
        />
      </label>
      {/* Honeypot for bots */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden hidden />
      <button type="submit" disabled={pending} className="btn-accent w-full disabled:opacity-60">
        {pending ? "Sending..." : button}
      </button>
      {state?.error ? (
        <p role="alert" className="text-sm font-bold text-destructive">
          {state.error}
        </p>
      ) : null}
      {state?.whatsappUrl ? (
        <a
          href={state.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#14703f] px-6 text-white"
        >
          <MessageCircleIcon className="size-4" aria-hidden /> Send on WhatsApp
        </a>
      ) : null}
      <p className="text-xs text-muted-foreground">
        {privacyNote} See our{" "}
        <Link href="/pages/privacy-policy" className="underline">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}
