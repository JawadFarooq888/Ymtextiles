"use client";

import { useActionState, useId } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { subscribeAction } from "@/features/newsletter/actions";

export function NewsletterForm({ source }: { source: string }) {
  const [state, formAction, pending] = useActionState(subscribeAction, undefined);
  const id = useId();

  if (state?.ok) {
    return (
      <p role="status" className="text-sm text-brand-ink">
        Thank you! You&apos;re on the list.
      </p>
    );
  }

  return (
    <form action={formAction} className="grid gap-3">
      <input type="hidden" name="source" value={source} />
      <div className="flex gap-2">
        <label htmlFor={`${id}-email`} className="sr-only">
          Email address
        </label>
        <Input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Your email address"
          className="h-11 rounded-lg bg-brand-mist px-4 text-brand-ink"
        />
        <button
          type="submit"
          disabled={pending}
          className="btn-accent min-h-11 shrink-0 text-sm disabled:opacity-60"
        >
          {pending ? "..." : "Sign up"}
        </button>
      </div>
      <label className="flex items-start gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 size-5 shrink-0 accent-primary"
        />
        <span>
          I&apos;d like to receive emails about new arrivals and offers. Unsubscribe at any time.
          See our{" "}
          <Link href="/pages/privacy-policy" className="underline">
            privacy policy
          </Link>
          .
        </span>
      </label>
      {state?.error ? (
        <p role="alert" className="text-xs text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
