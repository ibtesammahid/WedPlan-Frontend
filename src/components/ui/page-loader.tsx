import { Loader2 } from "lucide-react";

interface PageLoaderProps {
  label?: string;
}

export default function PageLoader({ label = "Loading…" }: PageLoaderProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16 text-ink-soft">
      <span className="grid size-12 place-items-center rounded-full bg-white shadow-sm ring-1 ring-line">
        <Loader2 className="size-5 animate-spin text-rose" />
      </span>
      <p className="text-sm">{label}</p>
    </div>
  );
}
