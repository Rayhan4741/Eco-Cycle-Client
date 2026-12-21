"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Recycle,
  ShieldCheck,
  Truck,
  CreditCard,
  CheckCircle2,
  Leaf,
  Globe2,
  ClipboardList,
  Sparkles,
  Scale,
  Droplets,
  TreePine,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Submit Collection Request",
    description:
      "Select your waste categories, enter estimated weights, and choose a preferred pickup date and time slot.",
    icon: ClipboardList,
  },
  {
    step: "02",
    title: "Admin Approves & Assigns",
    description:
      "Our operations team verifies your service area, approves the request, and assigns a certified field operator.",
    icon: ShieldCheck,
  },
  {
    step: "03",
    title: "Operator Collects Waste",
    description:
      "The assigned operator confirms your pickup schedule, arrives on time, and weighs each category accurately.",
    icon: Truck,
  },
  {
    step: "04",
    title: "Pay Collection Fee",
    description:
      "Review the transparent weight-based final fee and complete secure online payment through SSLCommerz.",
    icon: CreditCard,
  },
  {
    step: "05",
    title: "Sorted & Recycled",
    description:
      "Your waste is sorted into recyclable and non-recyclable streams at partner facilities with full transparency.",
    icon: Recycle,
  },
];

const BENEFITS = [
  {
    title: "Verified Weight-Based Pricing",
    description:
      "Unit prices are locked when you book. Final fees are calculated strictly from actual collected weights.",
    icon: Scale,
  },
  {
    title: "End-to-End Traceability",
    description:
      "Track every milestone from pickup scheduling to final recycling breakdown right in your dashboard.",
    icon: CheckCircle2,
  },
  {
    title: "Trained & Vetted Operators",
    description:
      "Every collection operator is onboarded and monitored by our admin team for safe, punctual pickups.",
    icon: Truck,
  },
  {
    title: "AI Recycling Guidance",
    description:
      "Not sure how to sort an item? Ask our built-in Gemini AI assistant anytime for instant guidance.",
    icon: Sparkles,
  },
];

export default function HomePage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);

  useEffect(() => {
    apiRequest<{ success: boolean; data: WasteCategory[] }>(
      "/api/categories?limit=6",
      { auth: false }
    )
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]))
      .finally(() => setLoadingCats(false));
  }, []);

  const pickupHref =
    user?.role === "CUSTOMER" ? "/dashboard/request-pickup" : "/login";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Section 1: Hero */}
        <section className="relative overflow-hidden bg-emerald-950 text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="space-y-6"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-900/60 px-3.5 py-1 text-xs font-medium text-emerald-200">
                  <Leaf className="h-3.5 w-3.5 text-emerald-400" />
                  Smart Urban Waste Collection &amp; Verified Recycling
                </span>
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-[52px] leading-[1.12]">
                  Turn Everyday Waste Into{" "}
                  <span className="text-emerald-400">Measurable Impact</span>
                </h1>
                <p className="text-base sm:text-lg text-emerald-100/85 max-w-xl leading-relaxed">
                  Schedule doorstep pickups for plastic, paper, glass, metal, and e-waste.
                  Enjoy transparent weight-based pricing, secure digital payments, and verified
                  recycling reports for every collection.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link href={pickupHref}>
                    <Button size="lg" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold">
                      Request Waste Pickup
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/services">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-emerald-400/40 bg-transparent text-white hover:bg-emerald-900"
                    >
                      Explore Services
                    </Button>
                  </Link>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="relative"
              >
                <div className="overflow-hidden rounded-2xl border border-emerald-700/50 shadow-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80"
                    alt="Smart waste sorting and recycling collection"
                    className="h-[340px] sm:h-[420px] w-full object-cover"
                  />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-emerald-900/70 border border-emerald-800 p-3">
                    <p className="text-lg font-bold text-emerald-300">100%</p>
                    <p className="text-xs text-emerald-100/80">Weighed &amp; Verified</p>
                  </div>
                  <div className="rounded-xl bg-emerald-900/70 border border-emerald-800 p-3">
                    <p className="text-lg font-bold text-emerald-300">5 Steps</p>
                    <p className="text-xs text-emerald-100/80">Tracked Lifecycle</p>
                  </div>
                  <div className="rounded-xl bg-emerald-900/70 border border-emerald-800 p-3">
                    <p className="text-lg font-bold text-emerald-300">24/7 AI</p>
                    <p className="text-xs text-emerald-100/80">Sorting Assistant</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Section 2: Dynamic Waste Categories */}
        <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
                What We Collect
              </p>
              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                Active Waste Categories
              </h2>
              <p className="mt-2 text-slate-600 max-w-2xl">
                Dynamically managed collection streams with transparent per-kilogram pricing.
              </p>
            </div>
            <Link href="/waste-categories">
              <Button variant="outline">
                View All Categories
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {loadingCats ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-80 w-full rounded-xl" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <Card className="p-10 text-center text-slate-500">
              No active waste categories available yet. Please check back soon.
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => (
                <Card
                  key={cat._id}
                  className="overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  <div className="h-48 w-full overflow-hidden bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <CardContent className="flex-1 flex flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-semibold text-slate-900">{cat.name}</h3>
                      <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        {formatCurrency(cat.pricePerKg)}/kg
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1">
                      {cat.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <Link
                        href={`/waste-categories?selected=${cat._id}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-800"
                      >
                        Learn More
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link href={pickupHref}>
                        <Button size="sm" variant="secondary">
                          Request Pickup
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Why Choose Us */}
        <section className="bg-white border-y border-slate-200/80 py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
                Why Choose EcoCycle
              </p>
              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                Built for Accountability &amp; Cleaner Neighborhoods
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {BENEFITS.map((b) => {
                const Icon = b.icon;
                return (
                  <Card key={b.title} className="p-6 flex flex-col">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-4">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-base font-semibold text-slate-900">{b.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {b.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 4: How It Works */}
        <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
              Simple 5-Step Process
            </p>
            <h2 className="mt-1 text-3xl font-bold text-slate-900">How It Works</h2>
            <p className="mt-2 text-slate-600">
              From doorstep pickup request to certified recycling recovery in five transparent stages.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} className="p-5 flex flex-col relative">
                  <div className="flex items-center justify-between mb-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-2xl font-bold text-emerald-100">{item.step}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                    {item.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Section 5: Recycling Awareness */}
        <section className="bg-emerald-900 text-white py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-4">
                <p className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
                  Recycling Awareness
                </p>
                <h2 className="text-3xl font-bold">
                  Why Source Separation Matters More Than Ever
                </h2>
                <p className="text-emerald-100/90 leading-relaxed">
                  Contaminated waste streams send up to 40% of otherwise recyclable materials
                  straight to landfills. Keeping dry recyclables—like rinsed plastic bottles,
                  flattened cardboard, glass jars, and aluminum cans—separate from wet organic
                  waste dramatically improves material recovery rates.
                </p>
                <ul className="space-y-2.5 pt-2 text-sm text-emerald-100">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    Recycling 1 ton of paper saves approximately 17 mature trees and 26,000 liters of water.
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    Recycling aluminum cans uses 95% less energy than producing new metal from raw ore.
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    Proper e-waste recovery prevents toxic lead and mercury from leaching into groundwater.
                  </li>
                </ul>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-emerald-800/70 border border-emerald-700 p-6 text-center">
                  <TreePine className="h-8 w-8 text-emerald-300 mx-auto mb-3" />
                  <p className="text-2xl font-bold">17 Trees</p>
                  <p className="text-xs text-emerald-200 mt-1">Saved per ton of recycled paper</p>
                </div>
                <div className="rounded-2xl bg-emerald-800/70 border border-emerald-700 p-6 text-center">
                  <Droplets className="h-8 w-8 text-emerald-300 mx-auto mb-3" />
                  <p className="text-2xl font-bold">95%</p>
                  <p className="text-xs text-emerald-200 mt-1">Energy saved recycling aluminum</p>
                </div>
                <div className="rounded-2xl bg-emerald-800/70 border border-emerald-700 p-6 text-center">
                  <Globe2 className="h-8 w-8 text-emerald-300 mx-auto mb-3" />
                  <p className="text-2xl font-bold">Zero</p>
                  <p className="text-xs text-emerald-200 mt-1">Guesswork with verified weights</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6A: Additional Section 1 — Smart Preparation & Sorting Guide */}
        <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
              Environmental Protection Guide
            </p>
            <h2 className="mt-1 text-3xl font-bold text-slate-900">
              Prepare Your Recyclables Like a Pro
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <span className="inline-block rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 mb-3">
                Step 1: Rinse &amp; Dry
              </span>
              <h3 className="text-lg font-semibold text-slate-900">Clean Food Residue</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Quickly rinse plastic bottles, glass jars, and tin cans before storing. Dry,
                clean containers prevent odor and ensure higher recyclability during sorting.
              </p>
            </Card>
            <Card className="p-6">
              <span className="inline-block rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 mb-3">
                Step 2: Flatten &amp; Bundle
              </span>
              <h3 className="text-lg font-semibold text-slate-900">Save Collection Space</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Flatten cardboard boxes and crush plastic bottles to maximize truck capacity,
                lowering collection fuel emissions across our urban routes.
              </p>
            </Card>
            <Card className="p-6">
              <span className="inline-block rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 mb-3">
                Step 3: Separate E-Waste
              </span>
              <h3 className="text-lg font-semibold text-slate-900">Handle Electronics Safely</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Never mix batteries, chargers, or circuit boards with household trash. Group
                them under our E-Waste category for safe dismantling.
              </p>
            </Card>
          </div>
        </section>

        {/* Section 6B: Additional Section 2 — Community Green Pledge & CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Leaf className="h-3.5 w-3.5" />
                Join the Circular Economy
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold">
                Ready to Schedule Your First Smart Waste Pickup?
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Create a free customer account in under a minute, pick your waste categories,
                and track every kilogram from your doorstep to certified recycling centers.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href={user ? pickupHref : "/register"}>
                <Button size="lg" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold">
                  {user ? "Book a Pickup Now" : "Create Free Account"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/about">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-slate-600 bg-transparent text-white hover:bg-slate-800"
                >
                  Learn About Our Mission
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
