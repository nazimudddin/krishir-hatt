import Link from "next/link";
import { ArrowLeft, Home, Search } from "lucide-react";

import { SiteShell } from "@/components/site/site-shell";
import { primaryButtonClass, secondaryButtonClass } from "@/lib/client";

export default function NotFound() {
  return (
    <SiteShell>
      <section className="relative overflow-hidden px-4 py-20 sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,0.14),transparent_55%),radial-gradient(circle_at_80%_70%,rgba(245,158,11,0.14),transparent_55%)]"
        />
        <div className="relative mx-auto flex max-w-2xl flex-col items-center text-center">
          <div className="relative grid size-40 place-items-center">
            <span className="absolute inset-0 rounded-full border-2 border-dashed border-brand/25" />
            <span className="absolute inset-4 rounded-full bg-gradient-to-br from-emerald-100 via-lime-50 to-amber-100 shadow-inner" />
            <span className="relative text-6xl" role="img" aria-label="Empty harvest basket">
              🧺
            </span>
            <span className="float-slow absolute -top-1 right-3 text-3xl" aria-hidden="true">
              🌱
            </span>
            <span className="float-slower absolute bottom-2 -left-2 text-2xl" aria-hidden="true">
              🥭
            </span>
          </div>

          <p className="mt-8 text-[11px] font-bold tracking-[0.25em] text-brand uppercase">
            Error 404 · Page not found
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-[-0.03em] text-ink sm:text-5xl">
            This field hasn&apos;t been planted yet
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-ink-soft sm:text-base">
            The page you are looking for may have been harvested, moved, or
            never existed. Let&apos;s get you back to the fresh produce.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className={primaryButtonClass}>
              <Home className="size-4" />
              Back to Home
            </Link>
            <Link href="/batches" className={secondaryButtonClass}>
              <Search className="size-4" />
              Browse Harvest Batches
            </Link>
          </div>

          <Link
            href="/about"
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-strong hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            Learn how KrishiHaat works
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
