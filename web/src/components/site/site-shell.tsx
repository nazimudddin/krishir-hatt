"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { BrandLogo } from "@/components/brand";
import { authClient } from "@/lib/auth-client";
import {
  CATEGORY_OPTIONS,
  clearAuthToken,
  cn,
  dashboardPathForRole,
  getInitials,
  normalizeRole,
  primaryButtonClass,
  syncAuthTokenForUser,
  type Role,
} from "@/lib/client";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "AI Assistant", href: "/ai" },
  { label: "About", href: "/about" },
];

const ROLE_LABEL: Record<Role, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

const ROLE_BADGE: Record<Role, string> = {
  user: "border-sky-200 bg-sky-50 text-sky-700",
  operator: "border-emerald-200 bg-emerald-50 text-emerald-700",
  admin: "border-amber-200 bg-amber-50 text-amber-700",
};

export function XLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
    </svg>
  );
}

function InstagramLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.83v1.64h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.5c0-1.31-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21h-4V9Z" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const rawUser = session?.user;
  const role = normalizeRole(rawUser?.role);
  const displayUser = rawUser
    ? {
        name: rawUser.name || "KrishiHaat member",
        email: rawUser.email || "",
        image: rawUser.image || "",
        role,
      }
    : null;

  useEffect(() => {
    if (!isPending) syncAuthTokenForUser(session?.user?.email);
  }, [isPending, session?.user?.email]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [dropdownOpen]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      clearAuthToken();
      setDropdownOpen(false);
      setMobileOpen(false);
      toast.success("Logged out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={cn(
          "relative mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl border px-3.5 transition-all duration-300 sm:px-5",
          scrolled
            ? "h-14 border-ink/10 bg-white/90 shadow-[0_18px_45px_-26px_rgba(20,83,45,0.55)] backdrop-blur-xl"
            : "h-16 border-white/70 bg-white/70 shadow-[0_10px_35px_-24px_rgba(20,83,45,0.45)] backdrop-blur-md"
        )}
      >
        <Link href="/" aria-label="KrishiHaat home">
          <BrandLogo className="transition-transform duration-300 hover:-translate-y-0.5" />
        </Link>

        <nav
          aria-label="Primary"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand/10 text-brand-strong"
                    : "text-ink-soft hover:bg-ink/[0.04] hover:text-ink"
                )}
              >
                {link.href === "/ai" && <Sparkles className="size-3.5" />}
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <span className="h-9 w-28 animate-pulse rounded-full bg-ink/5" />
          ) : displayUser ? (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((value) => !value)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 py-1.5 pr-2.5 pl-1.5 text-sm font-medium text-ink transition hover:border-brand/30 hover:bg-white"
              >
                {displayUser.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={displayUser.image}
                    alt={displayUser.name}
                    className="size-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="grid size-8 place-items-center rounded-full bg-[linear-gradient(145deg,#22c55e,#14532d)] text-[11px] font-bold text-white">
                    {getInitials(displayUser.name)}
                  </span>
                )}
                <span className="max-w-28 truncate">{displayUser.name.split(" ")[0]}</span>
                <ChevronDown
                  className={cn(
                    "size-4 text-ink-soft transition",
                    dropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="fade-up absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_28px_70px_-30px_rgba(16,36,26,0.55)]"
                >
                  <div className="border-b border-ink/10 bg-[linear-gradient(135deg,rgba(220,252,231,0.7),rgba(254,243,199,0.5))] px-4 py-3.5">
                    <p className="truncate text-sm font-bold text-ink">
                      {displayUser.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-ink-soft">
                      {displayUser.email}
                    </p>
                    <span
                      className={cn(
                        "mt-2 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        ROLE_BADGE[role]
                      )}
                    >
                      {ROLE_LABEL[role]}
                    </span>
                  </div>
                  <div className="p-1.5">
                    <Link
                      href={dashboardPathForRole(role)}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-brand/5"
                    >
                      <LayoutDashboard className="size-4 text-brand" />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-brand/5"
                    >
                      <UserRound className="size-4 text-brand" />
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                    >
                      <LogOut className="size-4" />
                      {signingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(120deg,#16a34a,#14532d)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(20,83,45,0.9)] transition hover:-translate-y-0.5"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="grid size-10 place-items-center rounded-xl border border-ink/10 bg-white/60 text-ink lg:hidden"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="fade-up mx-auto mt-2 max-w-7xl rounded-2xl border border-ink/10 bg-white/95 p-3 shadow-xl backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition",
                    active
                      ? "bg-brand/10 text-brand-strong"
                      : "text-ink-soft hover:bg-brand/5 hover:text-ink"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-2 flex flex-col gap-2 border-t border-ink/10 pt-3">
            {displayUser ? (
              <>
                <div className="flex items-center gap-2 px-1 pb-1">
                  <span className="truncate text-sm font-semibold text-ink">
                    {displayUser.name}
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                      ROLE_BADGE[role]
                    )}
                  >
                    {ROLE_LABEL[role]}
                  </span>
                </div>
                <Link
                  href={dashboardPathForRole(role)}
                  onClick={() => setMobileOpen(false)}
                  className={cn(primaryButtonClass, "w-full")}
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-ink/10 px-4 py-2.5 text-center text-sm font-medium text-ink"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 disabled:opacity-60"
                >
                  {signingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-ink/10 px-4 py-3 text-center text-sm font-medium text-ink"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className={cn(primaryButtonClass, "w-full")}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-ink/10 bg-[linear-gradient(180deg,#f8f6ef_0%,#eef5ec_100%)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.9fr_1.1fr]">
          <div>
            <Link href="/" aria-label="KrishiHaat home">
              <BrandLogo />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-ink-soft">
              Pre-order this season&apos;s harvest straight from verified
              Bangladeshi farmer groups. Fresh produce, fair prices and
              traceable farms — no middlemen.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="KrishiHaat on X"
                className="grid size-9 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink-soft transition hover:border-brand/30 hover:text-ink"
              >
                <XLogo className="size-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="KrishiHaat on Facebook"
                className="grid size-9 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink-soft transition hover:border-brand/30 hover:text-ink"
              >
                <FacebookLogo className="size-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="KrishiHaat on Instagram"
                className="grid size-9 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink-soft transition hover:border-brand/30 hover:text-ink"
              >
                <InstagramLogo className="size-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="KrishiHaat on LinkedIn"
                className="grid size-9 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink-soft transition hover:border-brand/30 hover:text-ink"
              >
                <LinkedinLogo className="size-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
              {[
                { label: "Home", href: "/" },
                { label: "Harvest Batches", href: "/batches" },
                { label: "AI Assistant", href: "/ai" },
                { label: "About / How it works", href: "/about" },
                { label: "Login", href: "/login" },
                { label: "Register", href: "/register" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition hover:text-brand-strong"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink">Crop Categories</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
              {CATEGORY_OPTIONS.map((category) => (
                <li key={category.value}>
                  <Link
                    href={`/batches?category=${encodeURIComponent(category.value)}`}
                    className="transition hover:text-brand-strong"
                  >
                    <span className="mr-1.5" aria-hidden="true">
                      {category.emoji}
                    </span>
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink">Contact Us</h3>
            <ul className="mt-4 space-y-3 text-sm text-ink-soft">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand" />
                <a href="mailto:hello@krishihaat.com" className="hover:text-brand-strong">
                  hello@krishihaat.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand" />
                <a href="tel:+8801712000000" className="hover:text-brand-strong">
                  +880 1712-000000
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
                <span>House 12, Road 5, Gulshan 2, Dhaka 1212, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-ink/10 pt-6 text-xs text-ink-soft sm:flex-row">
          <p>© {year} KrishiHaat. All rights reserved.</p>
          <p>Farm-to-Home Harvest Pre-Order Platform · Made for Bangladesh</p>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-ivory">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
