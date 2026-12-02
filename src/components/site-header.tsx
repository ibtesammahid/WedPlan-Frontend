"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { useAuth } from "@/components/providers";
import Avatar from "@/components/ui/avatar";
import { buttonClasses } from "@/components/ui/button";
import { ROLE_HOME } from "@/lib/constants";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Browse Services" },
];

export default function SiteHeader() {
  const { user, isPending, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus whenever the page changes. Adjusting state during render is the
  // recommended React pattern for keeping derived state in sync without an effect.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
    setProfileOpen(false);
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileRef.current &&
        event.target instanceof Node &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleSignOut() {
    setProfileOpen(false);
    await signOut();
    router.push("/");
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/90 backdrop-blur-md">
      <div className="container-page flex h-18 items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-2.5" aria-label="WedPlan home">
          <span className="grid size-10 place-items-center rounded-full bg-rose text-white">
            <Heart className="size-5" fill="currentColor" />
          </span>
          <span className="font-display text-2xl tracking-tight">
            Wed<span className="text-rose">Plan</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition",
                isActive(link.href) ? "bg-white text-rose-dark shadow-sm" : "text-ink-soft hover:text-ink",
              )}
            >
              {link.label}
            </Link>
          ))}
          {!isPending && user && (
            <Link
              href={ROLE_HOME[user.role] || "/dashboard"}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition",
                pathname.startsWith("/dashboard")
                  ? "bg-white text-rose-dark shadow-sm"
                  : "text-ink-soft hover:text-ink",
              )}
            >
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <span className="h-10 w-32 animate-pulse rounded-full bg-cream-dark" />
          ) : user ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3 text-sm transition hover:border-rose/40"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <Avatar src={user.image} name={user.name} size="sm" />
                <span className="max-w-28 truncate font-medium">{user.name}</span>
                <ChevronDown className={cn("size-4 text-ink-soft transition", profileOpen && "rotate-180")} />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-xl"
                >
                  <div className="flex items-center gap-3 border-b border-line/70 px-3 py-3">
                    <Avatar src={user.image} name={user.name} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-ink-soft">{user.email}</p>
                      <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-rose">
                        {user.role}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={ROLE_HOME[user.role] || "/dashboard"}
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-cream"
                    role="menuitem"
                  >
                    <LayoutDashboard className="size-4 text-ink-soft" /> Dashboard
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-cream"
                    role="menuitem"
                  >
                    <Settings className="size-4 text-ink-soft" /> Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-rose-dark hover:bg-rose-light"
                    role="menuitem"
                  >
                    <LogOut className="size-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/sign-in" className={buttonClasses({ variant: "ghost", size: "sm" })}>
                Sign In
              </Link>
              <Link href="/sign-up" className={buttonClasses({ variant: "primary", size: "sm" })}>
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="grid size-10 place-items-center rounded-full border border-line bg-white md:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-cream px-5 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-medium",
                  isActive(link.href) ? "bg-white text-rose-dark" : "text-ink-soft",
                )}
              >
                {link.label}
              </Link>
            ))}
            {user && (
              <Link href={ROLE_HOME[user.role] || "/dashboard"} className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft">
                Dashboard
              </Link>
            )}
          </nav>

          <div className="mt-4 border-t border-line pt-4">
            {isPending ? null : user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar src={user.image} name={user.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-ink-soft">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-full bg-rose-light px-3 py-2 text-xs font-medium text-rose-dark"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/sign-in" className={buttonClasses({ variant: "outline", size: "sm" })}>
                  Sign In
                </Link>
                <Link href="/sign-up" className={buttonClasses({ variant: "primary", size: "sm" })}>
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
