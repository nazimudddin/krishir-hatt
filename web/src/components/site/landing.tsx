"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  CreditCard,
  Leaf,
  MapPin,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Truck,
  Wheat,
} from "lucide-react";

import { BatchCard } from "@/components/site/batch-card";
import { SiteShell } from "@/components/site/site-shell";
import {
  api,
  cardClass,
  CATEGORY_OPTIONS,
  cn,
  formatBDT,
  primaryButtonClass,
  secondaryButtonClass,
  type Batch,
  type BatchListResponse,
} from "@/lib/client";

const STEPS = [
  {
    icon: Search,
    title: "Choose a Harvest",
    text: "Browse open harvest batches from verified farmer groups across Bangladesh.",
  },
  {
    icon: ShoppingBasket,
    title: "Pre-order in kg",
    text: "Pick the exact kilograms you need — above the minimum order for that batch.",
  },
  {
    icon: CreditCard,
    title: "Pay Securely",
    text: "Pay the full amount in BDT through SSLCommerz. Your kg is reserved after validation.",
  },
  {
    icon: Truck,
    title: "Get It Delivered After Harvest",
    text: "The operator dispatches after harvest and your order follows to your door.",
  },
];

const TRUST_POINTS = [
  {
    icon: BadgeCheck,
    title: "Verified farmer groups only",
    text: "Every operator is reviewed and verified by the KrishiHaat admin before posting a batch.",
  },
  {
    icon: MapPin,
    title: "Traceable to the district",
    text: "Know the farm, the district and the exact harvest date before you pay a single taka.",
  },
  {
    icon: ShieldCheck,
    title: "Protected online payment",
    text: "Payments run through SSLCommerz and every transaction is validated on our server.",
  },
  {
    icon: Leaf,
    title: "No middlemen, fairer prices",
    text: "Buyers pay less and farmers keep more because the harvest moves directly farm-to-home.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The Himsagar mangoes arrived two days after harvest — sweeter than anything I find in Dhaka markets, and I knew exactly which orchard they came from.",
    name: "Farhana Akter",
    role: "Buyer · Dhaka",
  },
  {
    quote:
      "My cooperative sold 1,400 kg of lychee before plucking a single fruit. Pre-orders changed how we plan our season.",
    name: "Rahim Uddin",
    role: "Operator · Barind Mango Growers",
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55 },
};

function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.15 }}
      className="relative mx-auto w-full max-w-[32rem] lg:mx-0 lg:justify-self-end"
    >
      <div
        aria-hidden="true"
        className="absolute -inset-8 -z-10 rounded-[3.5rem] bg-[radial-gradient(circle_at_30%_20%,rgba(34,197,94,0.28),transparent_58%),radial-gradient(circle_at_82%_82%,rgba(245,158,11,0.22),transparent_55%)] blur-2xl"
      />

      <div className="relative overflow-hidden rounded-[2.25rem] border border-white/15 bg-[linear-gradient(150deg,#14532d_0%,#166534_46%,#052e16_100%)] p-5 text-white shadow-[0_45px_90px_-40px_rgba(20,83,45,0.85)] sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 size-64 rounded-full bg-emerald-400/20 blur-3xl"
        />

        <div className="relative flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] text-emerald-200/80 uppercase">
              Live pre-order board
            </p>
            <p className="mt-1 text-lg font-bold tracking-tight">
              This season&apos;s harvest
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-emerald-50 backdrop-blur">
            <span className="relative flex size-2">
              <span className="pulse-dot absolute inline-flex size-full rounded-full bg-lime-300" />
              <span className="relative inline-flex size-2 rounded-full bg-lime-300" />
            </span>
            Open now
          </span>
        </div>

        <div className="relative mt-5 rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:p-5">
          <div className="flex items-center gap-4">
            <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-100 to-orange-200 text-4xl shadow-inner">
              🥭
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-bold">
                Rajshahi Himsagar Mango
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-100/75">
                <MapPin className="size-3.5" /> Rajshahi · Harvesting soon
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold tracking-tight">{formatBDT(120)}</p>
              <p className="text-[11px] text-emerald-100/70">per kg</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[
              { emoji: "🍯", name: "Sundarbans Honey", price: "৳650" },
              { emoji: "🍚", name: "Chinigura Rice", price: "৳92" },
              { emoji: "🐟", name: "Padma Rui", price: "৳340" },
            ].map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-white/10 bg-[#052e16]/40 px-2.5 py-3 text-center"
              >
                <span className="text-2xl" aria-hidden="true">
                  {item.emoji}
                </span>
                <p className="mt-1.5 truncate text-[11px] font-medium text-emerald-50/90">
                  {item.name}
                </p>
                <p className="text-xs font-bold text-lime-200">
                  {item.price}
                  <span className="font-normal text-emerald-100/60">/kg</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-lime-300/15 text-lime-200">
              <PackageCheck className="size-4.5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-white">Pre-order confirmed</p>
              <p className="text-[11px] text-emerald-100/70">
                10 kg × ৳120 + delivery
              </p>
            </div>
          </div>
          <p className="text-base font-bold text-lime-200">{formatBDT(1220)}</p>
        </div>
      </div>

      <div className="float-slow absolute -top-5 -right-3 hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-[0_22px_50px_-24px_rgba(16,36,26,0.55)] backdrop-blur sm:flex">
        <span className="grid size-9 place-items-center rounded-xl bg-emerald-100 text-brand-strong">
          <ShoppingBasket className="size-4.5" />
        </span>
        <div>
          <p className="text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
            SSLCommerz secured
          </p>
          <p className="text-xs font-bold text-ink">Pay in BDT online</p>
        </div>
      </div>

      <div className="float-slower absolute -bottom-6 -left-3 hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-[0_22px_50px_-24px_rgba(16,36,26,0.55)] backdrop-blur sm:flex">
        <span className="grid size-9 place-items-center rounded-xl bg-amber-100 text-amber-700">
          <Truck className="size-4.5" />
        </span>
        <div>
          <p className="text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
            Farm to home
          </p>
          <p className="text-xs font-bold text-ink">Dispatched after harvest</p>
        </div>
      </div>
    </motion.div>
  );
}

export function LandingPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api<BatchListResponse>("/api/batches?limit=6&availableOnly=true&sort=latest")
      .then((data) => {
        if (!active) return;
        setBatches((data?.batches || []).slice(0, 6));
        setError("");
      })
      .catch((err: Error) => {
        if (!active) return;
        setError(err.message || "Could not load harvest batches.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteShell>
      {/* Hero */}
      <section id="home" className="relative scroll-mt-28 overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-44 right-[-14%] size-[42rem] rounded-full bg-[radial-gradient(circle,rgba(34,197,94,0.24),transparent_66%)] blur-2xl" />
          <div className="absolute top-1/3 -left-48 size-[36rem] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.18),transparent_66%)] blur-2xl" />
          <div className="hero-grid absolute inset-0" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-10">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="relative z-10"
            >
              <div className="inline-flex items-center gap-2.5 rounded-full border border-brand/20 bg-white/75 py-1.5 pr-3.5 pl-3 text-[11px] font-medium text-ink-soft shadow-[0_8px_24px_-18px_rgba(20,83,45,0.6)] backdrop-blur">
                <span className="relative flex size-1.5">
                  <span className="pulse-dot absolute inline-flex size-full rounded-full bg-brand/60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-brand" />
                </span>
                <span className="text-[10px] font-semibold tracking-[0.16em] text-brand uppercase">
                  Farm-to-home pre-orders
                </span>
                <span className="hidden h-3 w-px bg-ink/15 sm:block" />
                <span className="hidden sm:inline">Harvested after you order</span>
              </div>

              <h1 className="mt-6 text-[2.7rem] leading-[1.03] font-bold tracking-[-0.035em] text-balance text-ink sm:text-6xl lg:text-[4.05rem] xl:text-[4.4rem]">
                Pre-order This Season&apos;s Harvest,
                <span className="relative mt-1 block w-fit">
                  <span className="bg-[linear-gradient(100deg,#14532d_0%,#15803d_45%,#22c55e_100%)] bg-clip-text text-transparent">
                    Straight From the Farmer.
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 300 16"
                    fill="none"
                    className="absolute -bottom-1.5 left-0 h-auto w-full text-sun sm:-bottom-2.5"
                  >
                    <path
                      d="M3 12C64 4 158 3 297 8"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                      pathLength={1}
                      className="hero-underline"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-pretty text-ink-soft sm:text-[1.0625rem] sm:leading-8">
                Verified farmer groups post their upcoming mango, lychee, rice,
                honey and fish harvests before picking. Reserve your kilograms
                now, pay securely with SSLCommerz, and receive fresh produce
                straight from the source.
              </p>

              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <Link href="/batches" className={cn(primaryButtonClass, "h-12 px-7")}>
                  Browse Harvests <ArrowUpRight className="size-4" />
                </Link>
                <Link
                  href="/register?role=operator"
                  className={cn(secondaryButtonClass, "h-12 bg-white/70 px-5")}
                >
                  <span className="grid size-6 place-items-center rounded-full bg-brand/10 text-brand">
                    <ArrowRight className="size-3.5" />
                  </span>
                  Sell Your Harvest
                </Link>
              </div>

              <ul className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-ink/10 pt-6 text-xs font-medium text-ink-soft">
                {[
                  { icon: ShieldCheck, label: "Secure SSLCommerz checkout" },
                  { icon: BadgeCheck, label: "Admin-verified operators" },
                  { icon: Leaf, label: "No middlemen" },
                ].map((feature) => (
                  <li key={feature.label} className="flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-lg bg-brand/10 text-brand">
                      <feature.icon className="size-3.5" />
                    </span>
                    {feature.label}
                  </li>
                ))}
              </ul>
            </motion.div>

            <HeroVisual />
          </div>
        </div>
      </section>

      {/* Dynamic: Open Harvest Batches */}
      <section
        id="batches"
        className="scroll-mt-24 border-y border-ink/10 bg-white/60 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <motion.div {...fadeUp}>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand/5 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-brand uppercase">
                <Wheat className="size-3.5" /> Open Harvest Batches
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
                Pre-order fresh from the farm
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-soft sm:text-base">
                The latest open harvests waiting for buyers. Each batch shows the
                farm, district, harvest date, price per kg and exactly how many
                kilograms are still available.
              </p>
            </motion.div>
            <Link
              href="/batches"
              className={cn(secondaryButtonClass, "w-fit shrink-0")}
            >
              View all batches
              <ArrowUpRight className="size-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className={cn(cardClass, "h-[27rem] animate-pulse bg-white/70")}
                />
              ))}
            </div>
          ) : error ? (
            <div className="mt-10 rounded-3xl border border-dashed border-ink/15 bg-white/70 px-6 py-12 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-100 text-amber-700">
                <Wheat className="size-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-ink">
                We couldn&apos;t load the harvest board
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft">
                {error}
              </p>
              <Link href="/batches" className={cn(primaryButtonClass, "mt-6")}>
                Open harvest batches <ArrowUpRight className="size-4" />
              </Link>
            </div>
          ) : batches.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-dashed border-ink/15 bg-white/70 px-6 py-12 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand/10 text-brand">
                <Sprout className="size-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-ink">
                No open harvests right now
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft">
                New harvest batches are posted throughout the season. Check back
                soon or register your farmer group to list the next one.
              </p>
              <Link href="/register?role=operator" className={cn(primaryButtonClass, "mt-6")}>
                Register as an operator <ArrowUpRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch, index) => (
                <BatchCard key={batch._id} batch={batch} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How KrishiHaat Works */}
      <section id="how-it-works" className="relative scroll-mt-24 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-sun/30 bg-amber-50 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              <Wheat className="size-3.5" /> How KrishiHaat works
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
              Four simple steps from farm to home
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-soft sm:text-base">
              No complicated contracts or hidden cuts. Just a clear path between
              the people who grow food and the people who need it.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className={cn(
                  cardClass,
                  "group relative overflow-hidden p-6 transition duration-300 hover:-translate-y-1 sm:p-7"
                )}
              >
                <span className="absolute -top-3 -right-1 text-7xl font-bold text-brand/[0.06] select-none">
                  0{index + 1}
                </span>
                <span className="grid size-12 place-items-center rounded-2xl bg-[linear-gradient(145deg,#dcfce7,#bbf7d0)] text-brand-strong shadow-inner">
                  <step.icon className="size-5.5" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-ink-soft">{step.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Extra: Crops in Season */}
      <section className="border-y border-ink/10 bg-white/60 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand/5 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-brand uppercase">
              <Sprout className="size-3.5" /> Crops in Season
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
              Explore what Bangladesh is growing now
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-soft sm:text-base">
              From Rajshahi mangoes and Sylhet lychees to Sundarbans honey and
              haor fish — pick a category to see what is open for pre-order.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_OPTIONS.map((category, index) => (
              <motion.div
                key={category.value}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <Link
                  href={`/batches?category=${encodeURIComponent(category.value)}`}
                  className={cn(
                    "group flex h-full items-center gap-4 rounded-3xl border border-ink/10 bg-gradient-to-br p-5 shadow-[0_18px_45px_-32px_rgba(16,36,26,0.35)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_55px_-30px_rgba(16,36,26,0.45)]",
                    category.tint
                  )}
                >
                  <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/75 text-4xl shadow-inner">
                    {category.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold text-ink">
                      {category.label}
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-ink-soft">
                      Fresh {category.label.toLowerCase()} harvests from verified
                      Bangladeshi farms.
                    </span>
                  </span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/80 text-brand-strong transition group-hover:bg-brand group-hover:text-white">
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why buy from farmers + testimonials */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <motion.div {...fadeUp}>
              <span className="inline-flex items-center gap-2 rounded-full border border-sun/30 bg-amber-50 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
                <BadgeCheck className="size-3.5" /> Why buy from farmers
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
                Know your farmer. Love your food.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-ink-soft sm:text-base">
                Every taka you spend goes further when there are no middlemen.
                Here is what makes a KrishiHaat pre-order different.
              </p>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {TRUST_POINTS.map((point) => (
                  <div key={point.title} className="flex items-start gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-strong">
                      <point.icon className="size-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">{point.title}</p>
                      <p className="mt-1 text-xs leading-6 text-ink-soft">
                        {point.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <div className="space-y-5">
              {TESTIMONIALS.map((testimonial, index) => (
                <motion.figure
                  key={testimonial.name}
                  initial={{ opacity: 0, x: 22 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.1 }}
                  className={cn(
                    cardClass,
                    "p-6 sm:p-7",
                    index === 1 && "lg:ml-10"
                  )}
                >
                  <blockquote className="text-sm leading-7 text-ink sm:text-[0.95rem]">
                    &ldquo;{testimonial.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-ink/10 pt-4">
                    <span className="grid size-10 place-items-center rounded-full bg-[linear-gradient(145deg,#22c55e,#14532d)] text-xs font-bold text-white">
                      {testimonial.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-ink">
                        {testimonial.name}
                      </span>
                      <span className="block text-xs text-ink-soft">
                        {testimonial.role}
                      </span>
                    </span>
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <motion.div
          {...fadeUp}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-[linear-gradient(120deg,#166534_0%,#14532d_50%,#052e16_100%)] px-6 py-12 text-white shadow-[0_40px_90px_-45px_rgba(20,83,45,0.9)] sm:px-12 sm:py-16"
        >
          <div aria-hidden="true" className="hero-grid absolute inset-0 opacity-30" />
          <div
            aria-hidden="true"
            className="absolute -right-20 -bottom-24 size-72 rounded-full bg-amber-400/20 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-emerald-100 uppercase">
                <BadgeCheck className="size-3.5" /> Free to join
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                Ready to reserve this season&apos;s harvest?
              </h2>
              <p className="mt-3 text-sm leading-7 text-emerald-50/75 sm:text-base">
                Whether you cook for your family or run a farmer cooperative,
                KrishiHaat brings the market to your fingertips. Create your
                account in less than a minute.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register?role=operator"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-brand-strong shadow-lg transition hover:-translate-y-0.5"
              >
                <Sprout className="size-4" /> Sell your harvest
              </Link>
              <Link
                href="/batches"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
              >
                <ShoppingBasket className="size-4" /> Browse harvests
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </SiteShell>
  );
}
