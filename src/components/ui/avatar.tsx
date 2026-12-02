import { cn, initials } from "@/lib/utils";

type AvatarSize = "sm" | "md" | "lg" | "xl";

interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: AvatarSize;
  className?: string;
}

export default function Avatar({ src, name = "", size = "md", className }: AvatarProps) {
  const sizes: Record<AvatarSize, string> = {
    sm: "size-8 text-[11px]",
    md: "size-10 text-xs",
    lg: "size-14 text-sm",
    xl: "size-20 text-lg",
  };

  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full bg-rose-light font-semibold text-rose-dark ring-1 ring-line",
        sizes[size],
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name || "Profile"} className="size-full object-cover" />
      ) : (
        initials(name) || "W"
      )}
    </span>
  );
}
