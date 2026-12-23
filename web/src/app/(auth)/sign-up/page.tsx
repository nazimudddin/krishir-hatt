"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShoppingBasket,
  Sprout,
  Store,
  UserRound,
} from "lucide-react";

import { BrandLogo } from "@/components/brand";
import { GoogleIcon } from "@/components/ui/google-icon";
import { authClient } from "@/lib/auth-client";
import { cn, safeRedirectPath } from "@/lib/client";
import { DISTRICT_OPTIONS } from "@/lib/districts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  farmName?: string;
  district?: string;
  address?: string;
}

const getPasswordError = (password: string): string | undefined => {
  if (password.length < 6) {
    return "At least 6 characters required.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Include at least one lowercase letter.";
  }
  return undefined;
};

type SignupRole = "buyer" | "farmer";

const ROLE_OPTIONS = [
  {
    value: "buyer" as const,
    title: "I want to buy",
    text: "Browse harvests and order fresh produce.",
    icon: ShoppingBasket,
  },
  {
    value: "farmer" as const,
    title: "I want to sell",
    text: "List crops and manage your own batches.",
    icon: Sprout,
  },
];

export default function SignUpPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [role, setRole] = useState<SignupRole>("buyer");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    farmName: "",
    district: "",
    address: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [nextPath, setNextPath] = useState("/dashboard");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedRole = params.get("role");
    if (requestedRole === "farmer" || requestedRole === "buyer") {
      setRole(requestedRole);
    }
    const requestedNext = params.get("next") || params.get("callbackUrl");
    setNextPath(safeRedirectPath(requestedNext, "/dashboard"));
  }, []);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(nextPath);
    }
  }, [isPending, session?.user, nextPath, router]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
    if (fieldErrors[name as keyof FieldErrors]) {
      setFieldErrors((current) => ({ ...current, [name]: undefined }));
    }
  };

  const handleRoleChange = (nextRole: SignupRole) => {
    setRole(nextRole);
    if (nextRole === "buyer" && fieldErrors.farmName) {
      setFieldErrors((current) => ({ ...current, farmName: undefined }));
    }
  };

  const validate = () => {
    const nextErrors: FieldErrors = {};
    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const farmName = formData.farmName.trim();
    const district = formData.district.trim();
    const address = formData.address.trim();

    if (!name) {
      nextErrors.name = "Full name is required.";
    }

    if (!email) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!phone) {
      nextErrors.phone = "Phone number is required.";
    }

    const passwordError = getPasswordError(formData.password);
    if (passwordError) {
      nextErrors.password = passwordError;
    }

    if (role === "farmer" && !farmName) {
      nextErrors.farmName = "Farm or group name is required.";
    }

    if (!district) {
      nextErrors.district = "Please select your district.";
    }

    if (!address) {
      nextErrors.address =
        role === "farmer"
          ? "Farm address is required."
          : "Delivery address is required.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (loading || googleLoading) return;
    if (!validate()) return;

    setLoading(true);
    try {
      const { error: signUpError } = await authClient.signUp.email({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role,
        phone: formData.phone.trim(),
        farmName: role === "farmer" ? formData.farmName.trim() : "",
        district: formData.district.trim(),
        address: formData.address.trim(),
      });

      if (signUpError) {
        setError(signUpError.message || "Registration failed");
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    if (loading || googleLoading) return;

    setGoogleLoading(true);
    try {
      const { error: socialError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: nextPath,
      });

      if (socialError) {
        setError(socialError.message || "Unable to start Google sign in.");
        setGoogleLoading(false);
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setGoogleLoading(false);
    }
  };

  const signInHref =
    nextPath !== "/dashboard"
      ? `/sign-in?next=${encodeURIComponent(nextPath)}`
      : "/sign-in";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#04120b] px-4 py-10 text-white">
      <div className="auth-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -left-40 top-10 size-[450px] rounded-full bg-emerald-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 size-[450px] rounded-full bg-amber-500/10 blur-[120px]" />

      <div className="relative z-10 grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2">
        {/* Left story panel */}
        <div className="hidden lg:block">
          <Link href="/" className="mb-12 inline-flex items-center">
            <BrandLogo light />
          </Link>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] text-emerald-300 uppercase">
            <span className="relative flex size-2">
              <span className="pulse-dot absolute inline-flex size-full rounded-full bg-emerald-400" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            Join the fair food movement
          </div>

          <h1 className="max-w-xl text-5xl leading-[1.1] font-bold tracking-tight xl:text-6xl">
            Grow together.
            <br />
            <span className="bg-gradient-to-r from-lime-200 via-emerald-300 to-emerald-500 bg-clip-text text-transparent">
              Trade fairer.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-emerald-100/60">
            Create one free account — whether you grow the harvest or cook with
            it. KrishiHaat keeps both sides of the market close.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            {[
              "Free to join",
              "No middlemen",
              "Fresh listings daily",
              "Secure checkout",
            ].map((item) => (
              <span
                key={item}
                className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-emerald-100/65"
              >
                ✓ {item}
              </span>
            ))}
          </div>

          <div className="mt-10 grid max-w-lg grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <Sprout className="size-5 text-lime-300" />
              <p className="mt-3 text-sm font-semibold">For farmers</p>
              <p className="mt-1 text-xs leading-6 text-emerald-100/50">
                List crops, set your price per kg and manage every order.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <ShoppingBasket className="size-5 text-amber-300" />
              <p className="mt-3 text-sm font-semibold">For buyers</p>
              <p className="mt-1 text-xs leading-6 text-emerald-100/50">
                Order exactly what you need, fresh and direct from the farm.
              </p>
            </div>
          </div>
        </div>

        {/* Sign up card */}
        <div className="mx-auto w-full max-w-md">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm text-emerald-100/60 transition hover:text-white"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>

          <div className="rounded-[28px] border border-white/10 bg-[#082016]/85 p-7 shadow-[0_30px_100px_-35px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:p-9">
            <div className="mb-8 lg:hidden">
              <Link href="/" className="mb-6 inline-flex">
                <BrandLogo light />
              </Link>
            </div>

            <div className="mb-7">
              <p className="mb-3 text-[11px] font-bold tracking-[0.2em] text-emerald-400 uppercase">
                Create account
              </p>
              <h2 className="text-3xl font-bold tracking-tight">
                Join KrishiHaat
              </h2>
              <p className="mt-3 text-sm leading-6 text-emerald-100/55">
                Pick how you want to use the marketplace, then tell us a bit
                about yourself.
              </p>
            </div>

            {/* Role picker */}
            <div className="mb-6 grid grid-cols-2 gap-3">
              {ROLE_OPTIONS.map((option) => {
                const active = role === option.value;
                const Icon = option.icon;

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleRoleChange(option.value)}
                    className={cn(
                      "rounded-2xl border p-3.5 text-left transition",
                      active
                        ? "border-emerald-400/70 bg-emerald-400/10 shadow-[0_0_0_3px_rgba(52,211,153,0.08)]"
                        : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-9 place-items-center rounded-xl",
                        active
                          ? option.value === "farmer"
                            ? "bg-lime-400/15 text-lime-300"
                            : "bg-amber-400/15 text-amber-300"
                          : "bg-white/5 text-emerald-100/50"
                      )}
                    >
                      <Icon className="size-4.5" />
                    </span>
                    <p
                      className={cn(
                        "mt-3 text-sm font-semibold",
                        active ? "text-white" : "text-emerald-100/70"
                      )}
                    >
                      {option.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-emerald-100/45">
                      {option.text}
                    </p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading || googleLoading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] py-3.5 text-sm font-semibold text-emerald-50 transition hover:border-white/25 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoogleIcon className="size-5" />
              {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
            </button>

            <div className="my-6 flex items-center gap-3 text-[11px] font-semibold tracking-[0.18em] text-emerald-100/35 uppercase">
              <span className="h-px flex-1 bg-white/10" />
              or sign up with email
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="signup-name"
                  className="mb-2 block text-sm font-medium text-emerald-50/90"
                >
                  Full name
                </label>
                <div className="flex items-center rounded-xl border border-white/10 bg-[#04120b]/70 transition focus-within:border-emerald-400/60 focus-within:ring-4 focus-within:ring-emerald-400/10">
                  <UserRound className="ml-4 size-5 shrink-0 text-emerald-400" />
                  <input
                    id="signup-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Rahim Uddin"
                    autoComplete="name"
                    aria-invalid={Boolean(fieldErrors.name)}
                    required
                    className="w-full bg-transparent px-4 py-3.5 text-sm text-white outline-none placeholder:text-emerald-100/25"
                  />
                </div>
                {fieldErrors.name && (
                  <p role="alert" className="mt-1.5 text-xs text-red-300">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-2 block text-sm font-medium text-emerald-50/90"
                >
                  Email address
                </label>
                <div className="flex items-center rounded-xl border border-white/10 bg-[#04120b]/70 transition focus-within:border-emerald-400/60 focus-within:ring-4 focus-within:ring-emerald-400/10">
                  <Mail className="ml-4 size-5 shrink-0 text-emerald-400" />
                  <input
                    id="signup-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    aria-invalid={Boolean(fieldErrors.email)}
                    required
                    className="w-full bg-transparent px-4 py-3.5 text-sm text-white outline-none placeholder:text-emerald-100/25"
                  />
                </div>
                {fieldErrors.email && (
                  <p role="alert" className="mt-1.5 text-xs text-red-300">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-phone"
                    className="mb-2 block text-sm font-medium text-emerald-50/90"
                  >
                    Phone
                  </label>
                  <div className="flex items-center rounded-xl border border-white/10 bg-[#04120b]/70 transition focus-within:border-emerald-400/60 focus-within:ring-4 focus-within:ring-emerald-400/10">
                    <Phone className="ml-4 size-5 shrink-0 text-emerald-400" />
                    <input
                      id="signup-phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="01XXXXXXXXX"
                      autoComplete="tel"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      required
                      className="w-full bg-transparent px-3.5 py-3.5 text-sm text-white outline-none placeholder:text-emerald-100/25"
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p role="alert" className="mt-1.5 text-xs text-red-300">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signup-password"
                    className="mb-2 block text-sm font-medium text-emerald-50/90"
                  >
                    Password
                  </label>
                  <div className="flex items-center rounded-xl border border-white/10 bg-[#04120b]/70 transition focus-within:border-emerald-400/60 focus-within:ring-4 focus-within:ring-emerald-400/10">
                    <LockKeyhole className="ml-4 size-5 shrink-0 text-emerald-400" />
                    <input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Min. 6 chars, A-Z & a-z"
                      autoComplete="new-password"
                      minLength={6}
                      aria-invalid={Boolean(fieldErrors.password)}
                      required
                      className="w-full bg-transparent px-3.5 py-3.5 text-sm text-white outline-none placeholder:text-emerald-100/25"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="mr-3.5 text-emerald-100/40 transition hover:text-emerald-300"
                    >
                      {showPassword ? (
                        <EyeOff className="size-5" />
                      ) : (
                        <Eye className="size-5" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p role="alert" className="mt-1.5 text-xs text-red-300">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>
              </div>

              {role === "farmer" && (
                <div>
                  <label
                    htmlFor="signup-farm"
                    className="mb-2 block text-sm font-medium text-emerald-50/90"
                  >
                    Farm / Group Name
                  </label>
                  <div className="flex items-center rounded-xl border border-white/10 bg-[#04120b]/70 transition focus-within:border-emerald-400/60 focus-within:ring-4 focus-within:ring-emerald-400/10">
                    <Store className="ml-4 size-5 shrink-0 text-emerald-400" />
                    <input
                      id="signup-farm"
                      type="text"
                      name="farmName"
                      value={formData.farmName}
                      onChange={handleChange}
                      placeholder="e.g. Barind Mango Growers"
                      autoComplete="organization"
                      aria-invalid={Boolean(fieldErrors.farmName)}
                      required
                      className="w-full bg-transparent px-4 py-3.5 text-sm text-white outline-none placeholder:text-emerald-100/25"
                    />
                  </div>
                  {fieldErrors.farmName && (
                    <p role="alert" className="mt-1.5 text-xs text-red-300">
                      {fieldErrors.farmName}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="signup-district"
                  className="mb-2 block text-sm font-medium text-emerald-50/90"
                >
                  District
                </label>
                <div className="flex items-center rounded-xl border border-white/10 bg-[#04120b]/70 transition focus-within:border-emerald-400/60 focus-within:ring-4 focus-within:ring-emerald-400/10">
                  <MapPin className="ml-4 size-5 shrink-0 text-emerald-400" />
                  <select
                    id="signup-district"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.district)}
                    required
                    className={cn(
                      "w-full appearance-none bg-transparent px-4 py-3.5 text-sm outline-none [&>option]:bg-[#082016] [&>option]:text-white",
                      formData.district
                        ? "text-white"
                        : "text-emerald-100/45"
                    )}
                  >
                    <option value="">Select district</option>
                    {DISTRICT_OPTIONS.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none mr-4 size-4 shrink-0 text-emerald-100/40" />
                </div>
                {fieldErrors.district && (
                  <p role="alert" className="mt-1.5 text-xs text-red-300">
                    {fieldErrors.district}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-address"
                  className="mb-2 block text-sm font-medium text-emerald-50/90"
                >
                  {role === "farmer" ? "Farm address" : "Delivery address"}
                </label>
                <div className="flex items-center rounded-xl border border-white/10 bg-[#04120b]/70 transition focus-within:border-emerald-400/60 focus-within:ring-4 focus-within:ring-emerald-400/10">
                  <MapPin className="ml-4 size-5 shrink-0 text-emerald-400" />
                  <input
                    id="signup-address"
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder={
                      role === "farmer"
                        ? "Village, upazila, district"
                        : "House, road, city"
                    }
                    autoComplete="street-address"
                    aria-invalid={Boolean(fieldErrors.address)}
                    required
                    className="w-full bg-transparent px-4 py-3.5 text-sm text-white outline-none placeholder:text-emerald-100/25"
                  />
                </div>
                {fieldErrors.address && (
                  <p role="alert" className="mt-1.5 text-xs text-red-300">
                    {fieldErrors.address}
                  </p>
                )}
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 via-green-600 to-green-800 py-3.5 font-semibold text-white shadow-lg shadow-emerald-950/50 transition hover:-translate-y-0.5 hover:shadow-emerald-900/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Creating account..."
                  : role === "farmer"
                    ? "Create farmer account"
                    : "Create buyer account"}
                {!loading && (
                  <ArrowUpRight className="size-5 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                )}
              </button>
            </form>

            <div className="mt-7 border-t border-white/10 pt-5 text-center">
              <p className="text-sm text-emerald-100/55">
                Already have an account?{" "}
                <Link
                  href={signInHref}
                  className="font-semibold text-emerald-300 transition hover:text-amber-300"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-emerald-100/35">
            © 2026 KrishiHaat. Fresh harvests, fair prices.
          </p>
        </div>
      </div>
    </main>
  );
}
