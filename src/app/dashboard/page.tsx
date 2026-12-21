"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Clock,
  CalendarCheck,
  CheckCircle2,
  Scale,
  Wallet,
  PlusCircle,
  ArrowRight,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CUSTOMER_NAV } from "@/components/layout/CustomerNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RequestStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CollectionRequestItem } from "@/types";

interface CustomerDashboardData {
  summary: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    awaitingPayment: number;
    totalWasteCollectedKg: number;
    totalAmountPaid: number;
  };
  statusDistribution: { status: string; count: number }[];
  recentRequests: CollectionRequestItem[];
}

export default function CustomerDashboardPage() {
  const [data, setData] = useState<CustomerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ success: boolean; data: CustomerDashboardData }>("/api/dashboard/customer")
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const s = data?.summary;

  const cards = [
    { label: "Total Requests", value: s?.totalRequests ?? 0, icon: ClipboardList, color: "text-emerald-600 bg-emerald-50" },
    { label: "Pending Requests", value: s?.pendingRequests ?? 0, icon: Clock, color: "text-amber-600 bg-amber-50" },
    { label: "Scheduled Pickups", value: s?.scheduledPickups ?? 0, icon: CalendarCheck, color: "text-indigo-600 bg-indigo-50" },
    { label: "Completed Collections", value: s?.completedCollections ?? 0, icon: CheckCircle2, color: "text-emerald-700 bg-emerald-50" },
    { label: "Total Waste Collected", value: `${s?.totalWasteCollectedKg ?? 0} kg`, icon: Scale, color: "text-cyan-700 bg-cyan-50" },
    { label: "Total Amount Paid", value: formatCurrency(s?.totalAmountPaid ?? 0), icon: Wallet, color: "text-teal-700 bg-teal-50" },
  ];

  return (
    <DashboardShell
      allowedRole="CUSTOMER"
      navItems={CUSTOMER_NAV}
      title="Customer Dashboard"
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Overview</h2>
              <p className="text-sm text-slate-500">
                Track your doorstep pickups, fees, and recycling progress.
              </p>
            </div>
            <Link href="/dashboard/request-pickup">
              <Button>
                <PlusCircle className="h-4 w-4" />
                Request Waste Pickup
              </Button>
            </Link>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <Card key={c.label} className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      {c.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{c.value}</p>
                  </div>
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.color}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Collection Requests */}
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Collection Requests</CardTitle>
                <Link
                  href="/dashboard/requests"
                  className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </CardHeader>
              <CardContent>
                {!data?.recentRequests?.length ? (
                  <div className="py-10 text-center space-y-3">
                    <p className="text-sm text-slate-500">
                      You have not submitted any collection requests yet.
                    </p>
                    <Link href="/dashboard/request-pickup">
                      <Button size="sm">Create Your First Request</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-500">
                          <th className="pb-2.5">Request #</th>
                          <th className="pb-2.5">Date</th>
                          <th className="pb-2.5">Status</th>
                          <th className="pb-2.5">Payment</th>
                          <th className="pb-2.5 text-right">Fee</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.recentRequests.map((req) => (
                          <tr key={req._id} className="hover:bg-slate-50/70">
                            <td className="py-3 font-medium">
                              <Link
                                href={`/dashboard/requests/${req._id}`}
                                className="text-emerald-700 hover:underline"
                              >
                                {req.requestNumber}
                              </Link>
                            </td>
                            <td className="py-3 text-slate-600">{formatDate(req.createdAt)}</td>
                            <td className="py-3">
                              <RequestStatusBadge status={req.status} />
                            </td>
                            <td className="py-3">
                              <PaymentStatusBadge status={req.paymentStatus} />
                            </td>
                            <td className="py-3 text-right font-medium text-slate-800">
                              {formatCurrency(req.finalFee ?? req.estimatedFee)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Request Status Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Request Status Overview</CardTitle>
              </CardHeader>
              <CardContent>
                {!data?.statusDistribution?.length ? (
                  <p className="text-sm text-slate-500 py-8 text-center">No status data yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.statusDistribution.map((st) => (
                      <div
                        key={st.status}
                        className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5"
                      >
                        <RequestStatusBadge status={st.status as CollectionRequestItem["status"]} />
                        <span className="text-sm font-bold text-slate-800">{st.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
