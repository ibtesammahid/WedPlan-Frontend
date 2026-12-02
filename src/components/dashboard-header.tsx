import type { ReactNode } from "react";

interface DashboardHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}

export default function DashboardHeader({ title, description, action }: DashboardHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-ink-soft">{description}</p>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}
