import Link from "next/link";
import { Heart, Search } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="container-page flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-rose-light text-rose-dark">
        <Search className="size-7" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-rose">404</p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">This page slipped away</h1>
      <p className="mt-3 max-w-md text-ink-soft">
        The page you are looking for may have moved, or the link might be a little outdated.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClasses({ size: "md" })}>
          Back to home
        </Link>
        <Link href="/services" className={buttonClasses({ variant: "outline", size: "md" })}>
          Browse services
        </Link>
      </div>
      <p className="mt-10 flex items-center gap-1.5 text-xs text-ink-soft">
        Made with <Heart className="size-3.5 text-rose" fill="currentColor" /> by WedPlan
      </p>
    </main>
  );
}
