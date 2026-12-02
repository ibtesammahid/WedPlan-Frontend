"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, BadgeCheck, ChevronDown, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/components/providers";
import Avatar from "@/components/ui/avatar";
import Badge from "@/components/ui/badge";
import Icon from "@/components/ui/icon";
import { DASHBOARD_LINKS, type DashboardLink } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

interface SidebarContentProps {
  user: User;
  links: DashboardLink[];
  pathname: string;
  onNavigate?: () => void;
  onSignOut: () => void;
}

function SidebarContent({ user, links, pathname, onNavigate, onSignOut }: SidebarContentProps) {
  const isVendor = user.role === "vendor";

  return (
    <>
      <div className="rounded-2xl border border-line bg-white p-4">
        <div className="flex items-center gap-3">
          <Avatar src={user.image} name={user.name} size="lg" />
          <div className="min-w-0">
            <p className="truncate font-medium">{user.name}</p>
            <p className="truncate text-xs text-ink-soft">{user.email}</p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              <Badge tone="rose" className="capitalize">{user.role}</Badge>
              {isVendor && (
                user.subscriptionPlan === "premium" ? (
                  <Badge tone="gold"><BadgeCheck className="size-3" /> Premium</Badge>
                ) : (
                  <Badge tone="neutral">Free plan</Badge>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <nav className="mt-4 space-y-1">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/dashboard/vendor" &&
              link.href !== "/dashboard/customer" &&
              link.href !== "/dashboard/admin" &&
              pathname.startsWith(`${link.href}/`));

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-ink text-cream shadow-sm"
                  : "text-ink-soft hover:bg-white hover:text-ink",
              )}
            >
              <Icon name={link.icon} className="size-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 space-y-1 border-t border-line pt-4">
        <Link
          href="/services"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-ink-soft hover:bg-white hover:text-ink"
        >
          <ArrowUpRight className="size-4" /> View public site
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm text-rose-dark hover:bg-rose-light"
        >
          <LogOut className="size-4" /> Logout
        </button>
      </div>
    </>
  );
}

interface DashboardShellProps {
  children: ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return <>{children}</>;

  const links = DASHBOARD_LINKS[user.role] ?? DASHBOARD_LINKS.customer;

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  return (
    <div className="container-page py-6 sm:py-10">
      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <SidebarContent
              user={user}
              links={links}
              pathname={pathname}
              onSignOut={handleSignOut}
            />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
            <div className="flex items-center gap-2.5">
              <Avatar src={user?.image} name={user?.name} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{user?.name}</p>
                <p className="text-[11px] capitalize text-ink-soft">{user?.role} dashboard</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium"
              aria-expanded={mobileOpen}
            >
              <Menu className="size-4" /> Menu <ChevronDown className={cn("size-3.5 transition", mobileOpen && "rotate-180")} />
            </button>
          </div>

          {mobileOpen && (
            <div className="mb-5 rounded-2xl border border-line bg-cream p-3 lg:hidden">
              <div className="mb-2 flex justify-end">
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-full p-1.5 text-ink-soft hover:bg-white">
                  <X className="size-4" />
                </button>
              </div>
              <SidebarContent
                user={user}
                links={links}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
                onSignOut={handleSignOut}
              />
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}
