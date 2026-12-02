import Link from "next/link";
import { ArrowLeft, CreditCard, ShieldCheck } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

export default function PaymentCancelPage() {
  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-xl rounded-3xl border border-line bg-white p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-cream-dark text-ink-soft">
          <CreditCard className="size-7" />
        </span>

        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.25em] text-rose">
          Checkout cancelled
        </p>
        <h1 className="mt-2 font-display text-4xl">No payment was made</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          You left Stripe before finishing checkout, so your card was not charged and your plan is
          unchanged. You can upgrade whenever the timing feels right.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/dashboard/vendor/subscription"
            className={buttonClasses({ variant: "rose" })}
          >
            <ArrowLeft className="size-4" /> Back to subscription
          </Link>
          <Link href="/dashboard/vendor" className={buttonClasses({ variant: "outline" })}>
            Vendor dashboard
          </Link>
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-ink-soft">
          <ShieldCheck className="size-3.5 text-sage" /> Secure checkout powered by Stripe
        </p>
      </div>
    </main>
  );
}
