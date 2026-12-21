"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Info, ArrowRight, Recycle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";

function WasteCategoriesContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const selectedParam = searchParams.get("selected");
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<WasteCategory | null>(null);

  useEffect(() => {
    apiRequest<{ success: boolean; data: WasteCategory[] }>(
      "/api/categories?limit=50",
      { auth: false }
    )
      .then((res) => {
        const list = res.data || [];
        setCategories(list);
        if (selectedParam) {
          const match = list.find((c) => c._id === selectedParam);
          if (match) setSelected(match);
        }
      })
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, [selectedParam]);

  const pickupHref =
    user?.role === "CUSTOMER" ? "/dashboard/request-pickup" : "/login";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        <section className="bg-emerald-950 text-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-900/80 border border-emerald-700 px-3.5 py-1 text-xs font-medium text-emerald-300">
              <Recycle className="h-3.5 w-3.5" />
              Active Recycling Streams
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
              Waste Categories &amp; Pricing
            </h1>
            <p className="text-emerald-100/85 max-w-2xl mx-auto text-base sm:text-lg">
              Browse all active waste categories accepted by EcoCycle, review accepted items,
              and check current per-kilogram collection rates.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-96 w-full rounded-xl" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <Card className="p-12 text-center text-slate-500">
              No active waste categories found.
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
                      <h2 className="text-lg font-bold text-slate-900">{cat.name}</h2>
                      <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        {formatCurrency(cat.pricePerKg)}/kg
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 line-clamp-3">
                      {cat.description}
                    </p>

                    {cat.acceptedExamples?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5 flex-1 content-start">
                        {cat.acceptedExamples.map((ex) => (
                          <span
                            key={ex}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
                          >
                            {ex}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setSelected(cat)}
                      >
                        <Info className="h-4 w-4" />
                        Details
                      </Button>
                      <Link href={pickupHref} className="flex-1">
                        <Button size="sm" className="w-full">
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
      </main>

      {/* Category Details Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || "Category Details"}
        description={
          selected ? `Collection Rate: ${formatCurrency(selected.pricePerKg)} per kg` : undefined
        }
        maxWidth="max-w-xl"
      >
        {selected && (
          <div className="space-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selected.image}
              alt={selected.name}
              className="h-52 w-full rounded-xl object-cover border border-slate-200"
            />
            <p className="text-sm text-slate-700 leading-relaxed">{selected.description}</p>
            {selected.acceptedExamples?.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Accepted Waste Examples
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selected.acceptedExamples.map((ex) => (
                    <li
                      key={ex}
                      className="flex items-center gap-2 text-sm text-slate-700 bg-emerald-50/60 rounded-lg px-3 py-1.5"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="pt-2 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Link href={pickupHref}>
                <Button>
                  Request Pickup
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  );
}

export default function WasteCategoriesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <WasteCategoriesContent />
    </Suspense>
  );
}
