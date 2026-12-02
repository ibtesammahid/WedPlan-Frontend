import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  rose: "bg-rose-light text-rose-dark",
  sage: "bg-sage-light text-sage",
  gold: "bg-[#fbf4e4] text-[#8a6a24]",
  ink: "bg-ink/5 text-ink",
};

type StatTone = keyof typeof tones;

interface StatCardProps {
  icon?: LucideIcon;
  label: ReactNode;
  value?: ReactNode;
  hint?: ReactNode;
  tone?: StatTone;
}

export default function StatCard({ icon: Icon, label, value, hint, tone = "rose" }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink-soft">{label}</p>
          <p className="mt-2 font-display text-3xl leading-none">{value ?? "—"}</p>
          {hint && <p className="mt-2 text-xs text-ink-soft">{hint}</p>}
        </div>
        {Icon && (
          <span className={cn("grid size-10 place-items-center rounded-xl", tones[tone])}>
            <Icon className="size-5" />
          </span>
        )}
      </div>
    </div>
  );
}
