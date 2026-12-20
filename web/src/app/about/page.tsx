import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  ClipboardCheck,
  CreditCard,
  LayoutDashboard,
  Leaf,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Truck,
  Users,
  Wheat,
} from "lucide-react";

import { SiteShell } from "@/components/site/site-shell";
import {
  cardClass,
  cn,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/lib/client";

const STEPS = [
  {
    icon: Search,
    title: "Choose a Harvest",
    text: "Browse open harvest batches from admin-verified farmer groups. Every batch shows the crop, district, harvest date, price per kg, minimum order and remaining kilograms.",
  },
  {
    icon: ShoppingBasket,
    title: "Pre-order in kg",
    text: "Open the batch details page and pre-order the exact whole kilograms you need. The total is always calculated on the server: kg × price per kg + flat delivery charge.",
  },
  {
    icon: CreditCard,
    title: "Pay Securely",
    text: "Pay in BDT through SSLCommerz sandbox checkout. After the payment is validated on our server, your order is confirmed and the batch stock is reduced atomically.",
  },
  {
    icon: Truck,
    title: "Get It Delivered After Harvest",
    text: "The operator marks the batch dispatched after harvest and then delivered. Every confirmed order follows the batch status until it reaches your address.",
  },
];

const STAKEHOLDERS = [
  {
    icon: ShoppingBasket,
    title: "For Buyers",
    points: [
      "Pre-order seasonal harvests by the kilogram",
      "Pay securely online with SSLCommerz in BDT",
      "Track orders from confirmed to delivered",
      "See payment history and ask the AI Harvest Assistant for recommendations",
    ],
  },
  {
    icon: Sprout,
    title: "For Operators (Farmer Groups)",
    points: [
      "Register your farm group and wait for admin verification",
      "Post harvest batches from the admin-managed crop list",
      "Watch pre-orders arrive and see the buyer list for every batch",
      "Mark batches dispatched or delivered; cancel a failed harvest with refunds pending",
    ],
  },
  {
    icon: ShieldCheck,
    title: "For Admins",
    points: [
      "Manage the master crop list (create, edit, activate, deactivate)",
      "Verify farmer groups before they can post batches",
      "Monitor every batch, user and transaction",
      "Track platform revenue with MongoDB aggregation analytics",
    ],
  },
];

const LIFECYCLE = [
  {
    step: "Open",
    title: "Pre-orders are live",
    text: "Buyers can pre-order until the harvest date or until available kg reaches zero. A full batch shows Sold Out.",
    tone: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  {
    step: "Dispatched",
    title: "Harvest picked & sent",
    text: "The operator marks an open batch dispatched. All confirmed orders of that batch become dispatched.",
    tone: "border-sky-200 bg-sky-50 text-sky-700",
  },
  {
    step: "Delivered",
    title: "Order complete",
    text: "The operator marks a dispatched batch delivered and every dispatched order follows.",
    tone: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  {
    step: "Cancelled",
    title: "Harvest failed",
    text: "If flood, storm or another failure hits, the operator cancels an open batch. Paid orders become cancelled with refund pending.",
    tone: "border-red-200 bg-red-50 text-red-600",
  },
];

export default function AboutPage() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink/10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 right-[-10%] size-[34rem] rounded-full bg-[radial-gradient(circle,rgba(34,197,94,0.2),transparent_66%)] blur-2xl" />
          <div className="absolute -bottom-40 left-[-10%] size-[30rem] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.16),transparent_66%)] blur-2xl" />
          <div className="hero-grid absolute inset-0" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand/5 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-brand uppercase">
            <Leaf className="size-3.5" /> About KrishiHaat
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl leading-[1.08] font-bold tracking-[-0.035em] text-ink sm:text-5xl">
            Pre-order the harvest before it leaves the{" "}
            <span className="bg-[linear-gradient(100deg,#14532d_0%,#15803d_45%,#22c55e_100%)] bg-clip-text text-transparent">
              farm.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-ink-soft">
            In Bangladesh, mangoes, lychees, aromatic rice, honey and river fish
            pass through three or four middlemen before reaching a city buyer.
            Farmers get a low price and buyers pay more for produce they cannot
            trace. KrishiHaat fixes that with pre-orders: the farmer knows the
            demand and gets paid before harvest, and the buyer gets fresh,
            traceable produce at a fair price straight from the source.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/batches" className={primaryButtonClass}>
              Browse Harvest Batches <ArrowUpRight className="size-4" />
            </Link>
            <Link href="/register?role=operator" className={secondaryButtonClass}>
              Register your farmer group
            </Link>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {[
              { icon: BadgeCheck, title: "Verified operators", text: "Farmer groups are approved by the admin before posting a harvest." },
              { icon: ShieldCheck, title: "Server-validated payments", text: "Every SSLCommerz payment is validated for amount and transaction ID." },
              { icon: PackageCheck, title: "No overselling", text: "Atomic stock updates guarantee available kg never drops below zero." },
            ].map((item) => (
              <div key={item.title} className={cn(cardClass, "p-5")}>
                <span className="grid size-11 place-items-center rounded-2xl bg-brand/10 text-brand-strong">
                  <item.icon className="size-5" />
                </span>
                <p className="mt-4 text-sm font-bold text-ink">{item.title}</p>
                <p className="mt-1 text-xs leading-6 text-ink-soft">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-sun/30 bg-amber-50 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
            <Wheat className="size-3.5" /> How it works
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Four steps from soil to your table
          </h2>
          <p className="mt-3 text-sm leading-7 text-ink-soft sm:text-base">
            A simple pre-order flow that protects both the farmer and the buyer.
          </p>
        </div>

        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className={cn(cardClass, "relative overflow-hidden p-6")}
            >
              <span className="absolute -top-3 -right-1 text-7xl font-bold text-brand/[0.06] select-none">
                0{index + 1}
              </span>
              <span className="grid size-12 place-items-center rounded-2xl bg-[linear-gradient(145deg,#dcfce7,#bbf7d0)] text-brand-strong shadow-inner">
                <step.icon className="size-5.5" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-7 text-ink-soft">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Stakeholders */}
      <section className="border-y border-ink/10 bg-white/60 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand/5 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-brand uppercase">
              <Users className="size-3.5" /> One platform, three roles
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
              Built for buyers, farmer groups and admins
            </h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {STAKEHOLDERS.map((item, index) => (
              <div
                key={item.title}
                className={cn(
                  cardClass,
                  "flex h-full flex-col p-6 sm:p-7",
                  index === 1 &&
                    "border-white/10 bg-[linear-gradient(145deg,#14532d,#052e16)] text-white"
                )}
              >
                <span
                  className={cn(
                    "grid size-12 place-items-center rounded-2xl",
                    index === 1
                      ? "bg-white/10 text-lime-200 ring-1 ring-white/15"
                      : "bg-brand/10 text-brand-strong"
                  )}
                >
                  <item.icon className="size-5.5" />
                </span>
                <h3
                  className={cn(
                    "mt-5 text-xl font-bold",
                    index === 1 ? "text-white" : "text-ink"
                  )}
                >
                  {item.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {item.points.map((point) => (
                    <li
                      key={point}
                      className={cn(
                        "flex items-start gap-2.5 text-sm leading-6",
                        index === 1 ? "text-emerald-50/85" : "text-ink-soft"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                          index === 1
                            ? "bg-lime-300/20 text-lime-200"
                            : "bg-brand/10 text-brand-strong"
                        )}
                      >
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Batch lifecycle */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-sun/30 bg-amber-50 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              <ClipboardCheck className="size-3.5" /> Batch lifecycle
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
              Clear status rules, no surprises
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-soft sm:text-base">
              Every batch starts as <strong className="text-ink">Open</strong>.
              The operator who owns it controls the next step, and all confirmed
              orders follow the batch. Delivered and cancelled are final.
            </p>
            <div className="mt-6 rounded-2xl border border-ink/10 bg-white/70 p-5 text-sm leading-7 text-ink-soft">
              <p className="font-semibold text-ink">Why pre-order?</p>
              <p className="mt-1">
                Farmers plan harvests with confirmed demand and get paid before
                picking. Buyers lock in seasonal produce at a fair price and know
                the exact farm, district and harvest date behind every kilogram.
              </p>
              <Link
                href="/ai"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-strong hover:underline"
              >
                Try the AI Harvest Assistant <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {LIFECYCLE.map((item) => (
              <div key={item.step} className={cn(cardClass, "p-5")}>
                <span
                  className={cn(
                    "inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wide uppercase",
                    item.tone
                  )}
                >
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-6 text-ink-soft">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-[linear-gradient(120deg,#166534_0%,#14532d_50%,#052e16_100%)] px-6 py-12 text-white shadow-[0_40px_90px_-45px_rgba(20,83,45,0.9)] sm:px-12 sm:py-16">
          <div aria-hidden="true" className="hero-grid absolute inset-0 opacity-30" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-emerald-100 uppercase">
                <LayoutDashboard className="size-3.5" /> Ready when you are
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                Join the farm-to-home harvest movement
              </h2>
              <p className="mt-3 text-sm leading-7 text-emerald-50/75 sm:text-base">
                Create a free buyer account to pre-order, or register your
                farmer group and get verified to sell your next harvest.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register?role=user"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-brand-strong shadow-lg transition hover:-translate-y-0.5"
              >
                <ShoppingBasket className="size-4" /> Join as a buyer
              </Link>
              <Link
                href="/register?role=operator"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
              >
                <Sprout className="size-4" /> Join as an operator
              </Link>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
