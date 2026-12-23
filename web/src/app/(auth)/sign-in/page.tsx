"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  HandCoins,
  LockKeyhole,
  Mail,
  ShieldCheck,
  ShoppingBasket,
} from "lucide-react";

import { BrandLogo } from "@/components/brand";
import { GoogleIcon } from "@/components/ui/google-icon";
import { authClient } from "@/lib/auth-client";
import { safeRedirectPath } from "@/lib/client";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const HIGHLIGHTS = [
  {
    icon: ShoppingBasket,
    title: "Fresh from the source",
    text: "Order harvests directly from local farms.",
  },
  {
    icon: HandCoins,
    title: "Fair for both sides",
    text: "Farmers keep more value, buyers pay less.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by design",
    text: "Protected sessions and safe online checkout.",
  },
];

export default function SignInPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [nextPath, setNextPath] = useState("/dashboard");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedNext = params.get("next") || params.get("callbackUrl");
    setNextPath(safeRedirectPath(requestedNext, "/dashboard"));
  }, []);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(nextPath);
    }
  }, [isPending, session?.user, nextPath, router]);

  const validate = () => {
    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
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
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInError) {
        setError(signInError.message || "Invalid email or password");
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

  const signUpHref =
    nextPath !== "/dashboard"
      ? `/sign-up?next=${encodeURIComponent(nextPath)}`
      : "/sign-up";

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
            Welcome back to the haat
          </div>

          <h1 className="max-w-xl text-5xl leading-[1.1] font-bold tracking-tight xl:text-6xl">
            Good food.
            <br />
            <span className="bg-gradient-to-r from-lime-200 via-emerald-300 to-emerald-500 bg-clip-text text-transparent">
              Fair deals.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-emerald-100/60">
            Sign in to manage your harvest listings, track incoming orders and
            keep fresh produce moving from farm to table.
          </p>

          <div className="mt-10 space-y-4">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-300">
                  <item.icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-0.5 text-sm text-emerald-100/55">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sign in card */}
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

            <div className="mb-8">
              <p className="mb-3 text-[11px] font-bold tracking-[0.2em] text-emerald-400 uppercase">
                Account login
              </p>
              <h2 className="text-3xl font-bold tracking-tight">
                Sign in to KrishiHaat
              </h2>
              <p className="mt-3 text-sm leading-6 text-emerald-100/55">
                Welcome back! Enter your details to continue to your dashboard.
              </p>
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
              or continue with email
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="signin-email"
                  className="mb-2 block text-sm font-medium text-emerald-50/90"
                >
                  Email address
                </label>
                <div className="flex items-center rounded-xl border border-white/10 bg-[#04120b]/70 transition focus-within:border-emerald-400/60 focus-within:ring-4 focus-within:ring-emerald-400/10">
                  <Mail className="ml-4 size-5 shrink-0 text-emerald-400" />
                  <input
                    id="signin-email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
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

              <div>
                <label
                  htmlFor="signin-password"
                  className="mb-2 block text-sm font-medium text-emerald-50/90"
                >
                  Password
                </label>
                <div className="flex items-center rounded-xl border border-white/10 bg-[#04120b]/70 transition focus-within:border-emerald-400/60 focus-within:ring-4 focus-within:ring-emerald-400/10">
                  <LockKeyhole className="ml-4 size-5 shrink-0 text-emerald-400" />
                  <input
                    id="signin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          password: undefined,
                        }));
                      }
                    }}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    aria-invalid={Boolean(fieldErrors.password)}
                    required
                    className="w-full bg-transparent px-4 py-3.5 text-sm text-white outline-none placeholder:text-emerald-100/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="mr-4 text-emerald-100/40 transition hover:text-emerald-300"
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
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-emerald-500 via-green-600 to-green-800 py-3.5 font-semibold text-white shadow-lg shadow-emerald-950/50 transition hover:-translate-y-0.5 hover:shadow-emerald-900/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Sign in"}
                {!loading && (
                  <ArrowUpRight className="size-5 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                )}
              </button>
            </form>

            <div className="mt-8 border-t border-white/10 pt-6 text-center">
              <p className="text-sm text-emerald-100/55">
                New to KrishiHaat?{" "}
                <Link
                  href={signUpHref}
                  className="font-semibold text-emerald-300 transition hover:text-amber-300"
                >
                  Create an account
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
