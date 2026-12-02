"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

interface GlobalErrorProps {
  error: unknown;
  reset: () => void;
}

function getDigest(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("digest" in error)) return undefined;
  const digest = error.digest;
  if (typeof digest === "string") return digest;
  if (typeof digest === "number") return String(digest);
  return undefined;
}

/**
 * Next.js error boundary for the whole site.
 * It is a client component so it can offer a retry button.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const digest = getDigest(error);

  return (
    <main className="container-page flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-rose-light text-rose-dark">
        <AlertTriangle className="size-7" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-rose">
        Something went wrong
      </p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">We hit a small snag</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
        The page could not be loaded right now. Please try again, or head back home while we
        sort it out.
        {digest ? (
          <span className="mt-2 block text-[11px] text-ink-soft/60">Reference: {digest}</span>
        ) : null}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className={buttonClasses({ size: "md" })}>
          <RefreshCw className="size-4" /> Try again
        </button>
        <Link href="/" className={buttonClasses({ variant: "outline", size: "md" })}>
          Back to home
        </Link>
      </div>
    </main>
  );
}
