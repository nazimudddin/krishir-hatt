"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  Home,
  LayoutDashboard,
  Leaf,
  Loader2,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  ShieldAlert,
  Sparkles,
  Sprout,
  UserRound,
  Users,
  WalletCards,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { BrandLogo, BrandMark } from "@/components/brand";
import { authClient } from "@/lib/auth-client";
import {
  clearAuthToken,
  cn,
  dashboardPathForRole,
  getInitials,
  normalizeRole,
  primaryButtonClass,
  syncAuthTokenForUser,
  type AppUser,
  type Role,
} from "@/lib/client";

interface DashboardContextValue {
  user: AppUser;
  refreshSession: () => Promise<unknown>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboardUser() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboardUser must be used inside DashboardShell");
  }
  return context.user;
}

export function useDashboardSession() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboardSession must be used inside DashboardShell");
  }
  return context;
}

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ClipboardList },
    { href: "/dashboard/user/payments", label: "Payment History", icon: WalletCards },
    { href: "/ai", label: "AI Assistant", icon: Sparkles },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/operator/add-batch", label: "Add Batch", icon: PlusCircle },
    { href: "/dashboard/operator/my-batches", label: "My Batches", icon: Sprout },
    { href: "/ai", label: "AI Assistant", icon: Sparkles },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/crops", label: "Manage Crops", icon: Leaf },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/batches", label: "All Batches", icon: Package },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: WalletCards },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
};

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

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/user": "User Overview",
  "/dashboard/user/orders": "My Orders",
  "/dashboard/user/payments": "Payment History",
  "/dashboard/operator": "Operator Overview",
  "/dashboard/operator/add-batch": "Add a Harvest Batch",
  "/dashboard/operator/my-batches": "My Batches",
  "/dashboard/admin": "Admin Overview",
  "/dashboard/admin/crops": "Manage Crops",
  "/dashboard/admin/users": "Manage Users",
  "/dashboard/admin/batches": "All Batches",
  "/dashboard/admin/transactions": "Transactions",
  "/dashboard/profile": "Profile",
};

function getPageTitle(pathname: string) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith("/dashboard/operator/my-batches/")) return "Batch Orders";
  return "Dashboard";
}

function requiredRoleForPath(pathname: string): Role | null {
  if (pathname === "/dashboard/user" || pathname.startsWith("/dashboard/user/")) {
    return "user";
  }
  if (
    pathname === "/dashboard/operator" ||
    pathname.startsWith("/dashboard/operator/")
  ) {
    return "operator";
  }
  if (pathname === "/dashboard/admin" || pathname.startsWith("/dashboard/admin/")) {
    return "admin";
  }
  return null;
}

function isNavActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  if (item.href.startsWith("/dashboard/profile")) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function UserAvatar({
  user,
  className,
}: {
  user: AppUser;
  className?: string;
}) {
  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name}
        className={cn(
          "size-10 shrink-0 rounded-full object-cover ring-2 ring-white",
          className
        )}
      />
    );
  }
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#22c55e,#14532d)] text-xs font-bold text-white shadow-[0_10px_20px_-12px_rgba(20,83,45,0.9)]",
        className
      )}
    >
      {getInitials(user.name)}
    </span>
  );
}

function SidebarContent({
  user,
  pathname,
  onNavigate,
  onSignOut,
  signingOut,
  collapsed = false,
}: {
  user: AppUser;
  pathname: string;
  onNavigate?: () => void;
  onSignOut: () => void;
  signingOut: boolean;
  collapsed?: boolean;
}) {
  const navItems = NAV_BY_ROLE[user.role] || NAV_BY_ROLE.user;

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex items-center pt-5 pb-4",
          collapsed ? "justify-center px-2" : "px-5"
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="KrishiHaat home"
          title="KrishiHaat home"
        >
          {collapsed ? <BrandMark /> : <BrandLogo />}
        </Link>
      </div>

      {collapsed ? (
        <div className="mx-2 mb-4 flex justify-center rounded-2xl border border-brand/15 bg-brand/5 py-3">
          <UserAvatar user={user} className="size-9 text-[10px]" />
        </div>
      ) : (
        <div className="mx-4 mb-4 rounded-2xl border border-brand/15 bg-[linear-gradient(135deg,rgba(220,252,231,0.9),rgba(254,243,199,0.6))] px-4 py-3.5">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-brand-strong/70 uppercase">
            Signed in as
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <p className="truncate text-sm font-bold text-ink">{user.name}</p>
            <span
              className={cn(
                "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                ROLE_BADGE[user.role]
              )}
            >
              {ROLE_LABEL[user.role]}
            </span>
          </div>
          {user.role === "operator" && (
            <p className="mt-1 truncate text-[11px] text-ink-soft">
              {user.isVerified ? "Verified operator" : "Verification pending"}
            </p>
          )}
        </div>
      )}

      <nav
        className={cn(
          "flex-1 space-y-1 overflow-y-auto pb-4",
          collapsed ? "px-2" : "px-3"
        )}
        aria-label="Dashboard"
      >
        {!collapsed && (
          <p className="px-3 pt-2 pb-2 text-[10px] font-semibold tracking-[0.2em] text-ink-soft/70 uppercase">
            Workspace
          </p>
        )}
        {navItems.map((item) => {
          const active = isNavActive(pathname, item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl py-2.5 text-sm font-medium transition",
                collapsed ? "justify-center px-2" : "px-3",
                active
                  ? "bg-[linear-gradient(120deg,#15803d,#14532d)] text-white shadow-[0_12px_24px_-14px_rgba(20,83,45,0.9)]"
                  : "text-ink-soft hover:bg-brand/5 hover:text-ink"
              )}
            >
              <Icon
                className={cn(
                  "size-[18px] shrink-0",
                  active ? "text-white" : "text-ink-soft/80 group-hover:text-brand"
                )}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-ink/10 p-3">
        <Link
          href="/"
          onClick={onNavigate}
          title="Back to Home"
          className={cn(
            "mb-1 flex items-center gap-3 rounded-xl py-2.5 text-sm font-medium text-ink-soft transition hover:bg-brand/5 hover:text-ink",
            collapsed ? "justify-center px-2" : "px-3"
          )}
        >
          <Home className="size-[18px] shrink-0" />
          {!collapsed && "Back to Home"}
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          disabled={signingOut}
          title="Logout"
          className={cn(
            "flex w-full items-center gap-3 rounded-xl py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60",
            collapsed ? "justify-center px-2" : "px-3"
          )}
        >
          {signingOut ? (
            <Loader2 className="size-[18px] shrink-0 animate-spin" />
          ) : (
            <LogOut className="size-[18px] shrink-0" />
          )}
          {!collapsed && (signingOut ? "Logging out..." : "Logout")}
        </button>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || "/dashboard";
  const { data: session, isPending, refetch } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const signingOutRef = useRef(false);

  const rawUser = session?.user as
    | {
        id: string;
        name: string;
        email: string;
        role?: string | null;
        phone?: string | null;
        district?: string | null;
        address?: string | null;
        farmName?: string | null;
        image?: string | null;
        isVerified?: boolean | null;
      }
    | undefined;

  useEffect(() => {
    if (!isPending) syncAuthTokenForUser(session?.user?.email);
  }, [isPending, session?.user?.email]);

  const role = rawUser ? normalizeRole(rawUser.role) : null;
  const user: AppUser | null = rawUser
    ? {
        id: rawUser.id,
        name: rawUser.name,
        email: rawUser.email,
        role: normalizeRole(rawUser.role),
        phone: rawUser.phone || "",
        district: rawUser.district || "",
        address: rawUser.address || "",
        farmName: rawUser.farmName || "",
        image: rawUser.image || "",
        isVerified: Boolean(rawUser.isVerified),
      }
    : null;

  useEffect(() => {
    if (!isPending && !rawUser && !signingOutRef.current) {
      const search = typeof window !== "undefined" ? window.location.search : "";
      const target = `${pathname}${search}`;
      const query =
        target && target !== "/dashboard"
          ? `?next=${encodeURIComponent(target)}`
          : "";
      router.replace(`/sign-in${query}`);
    }
  }, [isPending, rawUser, pathname, router]);

  // Role-based route protection: send users who open another role's route
  // back to their own dashboard.
  useEffect(() => {
    if (!user) return;
    const requiredRole = requiredRoleForPath(pathname);
    if (requiredRole && requiredRole !== user.role) {
      const ownDashboard = dashboardPathForRole(user.role);
      if (ownDashboard !== pathname) {
        router.replace(ownDashboard);
      }
    }
  }, [user, pathname, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleSignOut = async () => {
    signingOutRef.current = true;
    setSigningOut(true);
    try {
      await authClient.signOut();
      clearAuthToken();
      toast.success("Logged out successfully.");
      router.replace("/");
      router.refresh();
    } catch {
      signingOutRef.current = false;
      toast.error("Could not log out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  const refreshSession = async () => {
    try {
      await refetch?.();
    } catch {
      // ignore refresh failure; next navigation re-reads the session
    }
  };

  if (isPending) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory">
        <div className="flex flex-col items-center gap-3 text-ink-soft">
          <Loader2 className="size-7 animate-spin text-brand" />
          <p className="text-sm">Checking your session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory px-4">
        <div className="flex flex-col items-center gap-3 text-center text-ink-soft">
          <Loader2 className="size-7 animate-spin text-brand" />
          <p className="text-sm">
            Redirecting you to login so you can access your dashboard...
          </p>
        </div>
      </div>
    );
  }

  const requiredRole = requiredRoleForPath(pathname);
  if (requiredRole && requiredRole !== user.role) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory px-4">
        <div className="w-full max-w-md rounded-3xl border border-ink/10 bg-white p-8 text-center shadow-[0_18px_45px_-32px_rgba(16,36,26,0.35)]">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert className="size-7" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-ink">Forbidden</h1>
          <p className="mt-2 text-sm leading-7 text-ink-soft">
            You are signed in as a {ROLE_LABEL[user.role]} and cannot open the{" "}
            {ROLE_LABEL[requiredRole]} dashboard. Redirecting you to your own
            dashboard...
          </p>
          <Link
            href={dashboardPathForRole(user.role)}
            className={cn(primaryButtonClass, "mt-6")}
          >
            Go to my dashboard
          </Link>
        </div>
      </div>
    );
  }

  const pageTitle = getPageTitle(pathname);

  return (
    <DashboardContext.Provider value={{ user, refreshSession }}>
      <div className="min-h-screen bg-ivory text-ink">
        {/* Desktop sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-40 hidden border-r border-ink/10 bg-white/75 backdrop-blur-xl transition-[width] duration-200 lg:block",
            collapsed ? "w-20" : "w-64"
          )}
        >
          <SidebarContent
            user={user}
            pathname={pathname}
            onSignOut={handleSignOut}
            signingOut={signingOut}
            collapsed={collapsed}
          />
        </aside>

        <div
          className={cn(
            "transition-[padding] duration-200",
            collapsed ? "lg:pl-20" : "lg:pl-64"
          )}
        >
          {/* Top bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ink/10 bg-ivory/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="grid size-10 shrink-0 place-items-center rounded-xl border border-ink/10 bg-white/70 text-ink lg:hidden"
              >
                <Menu className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => setCollapsed((value) => !value)}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="hidden size-10 shrink-0 place-items-center rounded-xl border border-ink/10 bg-white/70 text-ink-soft transition hover:text-ink lg:grid"
              >
                {collapsed ? (
                  <PanelLeftOpen className="size-5" />
                ) : (
                  <PanelLeftClose className="size-5" />
                )}
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-ink-soft/70 uppercase">
                  KrishiHaat dashboard
                </p>
                <p className="truncate text-sm font-bold text-ink">{pageTitle}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/70 px-3 py-2 text-xs font-medium text-ink-soft transition hover:border-brand/30 hover:text-ink"
              >
                <Home className="size-4" />
                <span className="hidden sm:inline">Back to Home</span>
              </Link>

              <Link
                href="/dashboard/profile"
                className="flex items-center gap-2.5 rounded-full border border-ink/10 bg-white/70 py-1.5 pr-3 pl-1.5 transition hover:border-brand/30"
              >
                <UserAvatar user={user} className="size-8 text-[10px]" />
                <span className="hidden text-left sm:block">
                  <span className="block max-w-32 truncate text-xs font-semibold text-ink">
                    {user.name}
                  </span>
                  <span className="block text-[10px] font-medium text-ink-soft">
                    {ROLE_LABEL[user.role]}
                  </span>
                </span>
              </Link>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>

        {/* Mobile sidebar */}
        {mobileOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-[#07140d]/50 backdrop-blur-sm"
            />
            <aside className="fade-up absolute inset-y-0 left-0 w-[19rem] max-w-[86vw] border-r border-ink/10 bg-ivory shadow-2xl">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="absolute top-5 right-4 z-10 grid size-9 place-items-center rounded-full border border-ink/10 bg-white text-ink-soft"
              >
                <X className="size-4" />
              </button>
              <SidebarContent
                user={user}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
                onSignOut={handleSignOut}
                signingOut={signingOut}
              />
            </aside>
          </div>
        )}
      </div>
    </DashboardContext.Provider>
  );
}
