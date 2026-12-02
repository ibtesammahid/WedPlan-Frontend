import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import { buttonClasses } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { Service, User } from "@/types";

type VendorWithBadge = User & { premium?: boolean };

interface ServiceCardProps {
  service: Service;
  index?: number;
}

export default function ServiceCard({ service, index = 0 }: ServiceCardProps) {
  const vendor: Partial<VendorWithBadge> = service.vendor ?? {};
  const cover = service.images?.[0];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(44,36,48,0.35)]">
      <Link href={`/services/${service.id}`} className="relative block h-52 overflow-hidden bg-cream-dark">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt={service.serviceName}
            className="size-full object-cover transition duration-500 group-hover:scale-105"
            loading={index < 3 ? "eager" : "lazy"}
          />
        ) : (
          <div className="grid size-full place-items-center text-sm text-ink-soft">No image</div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-medium text-ink shadow-sm backdrop-blur">
          {service.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1 text-xs text-gold">
          <Star className="size-3.5 fill-current" />
          <span className="font-medium">4.9</span>
          <span className="text-ink-soft/60">· verified vendor</span>
        </div>

        <h3 className="mt-2 line-clamp-2 font-display text-xl leading-snug">
          <Link href={`/services/${service.id}`} className="hover:text-rose-dark">
            {service.serviceName}
          </Link>
        </h3>

        <div className="mt-3 flex items-center gap-2">
          <Avatar src={vendor.image} name={vendor.businessName || vendor.name} size="sm" />
          <div className="min-w-0">
            <p className="flex items-center gap-1 truncate text-xs font-medium">
              {vendor.businessName || vendor.name || "WedPlan Vendor"}
              {vendor.premium && <BadgeCheck className="size-3.5 shrink-0 text-rose" />}
            </p>
            <p className="truncate text-[11px] text-ink-soft">Wedding vendor</p>
          </div>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-soft">
          <MapPin className="size-3.5 text-rose" /> {service.location}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="text-lg font-semibold">
            {formatPrice(service.price)}
            <span className="text-xs font-normal text-ink-soft"> / event</span>
          </p>
          <Link
            href={`/services/${service.id}`}
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
