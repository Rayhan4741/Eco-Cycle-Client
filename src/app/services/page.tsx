"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Truck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";

export default function ServicesPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ success: boolean; data: WasteCategory[] }>(
      "/api/categories?limit=50",
      { auth: false }
    )
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  const pickupHref =
    user?.role === "CUSTOMER" ? "/dashboard/request-pickup" : "/login";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        <section className="bg-emerald-950 text-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-900/80 border border-emerald-700 px-3.5 py-1 text-xs font-medium text-emerald-300">
              <Truck className="h-3.5 w-3.5" />
              Doorstep Collection Services
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
              Smart Waste Collection Services
            </h1>
            <p className="text-emerald-100/85 max-w-2xl mx-auto text-base sm:text-lg">
              Every service below is powered directly by our active waste categories, with
              transparent per-kilogram pricing and verified recycling processing.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-96 w-full rounded-xl" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <Card className="p-12 text-center text-slate-500">
              No active collection services are currently available.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => (
                <Card
                  key={cat._id}
                  className="overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  <div className="h-52 w-full overflow-hidden bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <CardContent className="flex-1 flex flex-col p-6">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-xl font-bold text-slate-900">
                        {cat.name} Collection
                      </h2>
                      <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                        {formatCurrency(cat.pricePerKg)} / kg
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {cat.description}
                    </p>

                    {cat.acceptedExamples?.length > 0 && (
                      <div className="mt-4 space-y-1.5 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Accepted Items
                        </p>
                        <ul className="space-y-1">
                          {cat.acceptedExamples.slice(0, 4).map((ex) => (
                            <li
                              key={ex}
                              className="flex items-center gap-2 text-xs text-slate-600"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                              {ex}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-6 pt-4 border-t border-slate-100">
                      <Link href={pickupHref} className="block">
                        <Button className="w-full">
                          Request Pickup
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
