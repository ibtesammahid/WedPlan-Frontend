import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "border-line bg-cream-dark text-ink-soft",
  rose: "border-rose/25 bg-rose-light text-rose-dark",
  sage: "border-sage/25 bg-sage-light text-sage",
  gold: "border-gold/30 bg-[#fbf4e4] text-[#8a6a24]",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  ink: "border-ink/15 bg-ink text-cream",
};

type BadgeTone = keyof typeof tones;

interface BadgeProps extends ComponentProps<"span"> {
  tone?: BadgeTone;
}

export default function Badge({ tone = "neutral", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        tones[tone] ?? tones.neutral,
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
