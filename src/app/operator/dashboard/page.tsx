"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Inbox,
  CalendarCheck,
  PackageCheck,
  CheckCircle2,
  Scale,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { OPERATOR_NAV } from "@/components/layout/OperatorNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RequestStatusBadge } from "@/components/ui/badge";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { CollectionRequestItem } from "@/types";

const COLORS = ["#059669", "#0d9488", "#0284c7", "#d97706", "#7c3aed", "#dc2626"];

interface OperatorDashboardData {
  summary: {
    totalAssigned: number;
    newAssigned: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWeightKg: number;
  };
  categoryDistribution: { category: string; totalWeightKg: number; count: number }[];
  monthlyStats: { month: string; requests: number; collectedWeightKg: number }[];
  recentAssigned: CollectionRequestItem[];
}

export default function OperatorDashboardPage() {
  const [data, setData] = useState<OperatorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ success: boolean; data: OperatorDashboardData }>("/api/dashboard/operator")
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const s = data?.summary;
  const cards = [
    { label: "Total Assigned", value: s?.totalAssigned ?? 0, icon: ClipboardList, color: "bg-emerald-50 text-emerald-600" },
    { label: "New Assigned", value: s?.newAssigned ?? 0, icon: Inbox, color: "bg-blue-50 text-blue-600" },
    { label: "Scheduled Pickups", value: s?.scheduledPickups ?? 0, icon: CalendarCheck, color: "bg-indigo-50 text-indigo-600" },
    { label: "Collected Requests", value: s?.collectedRequests ?? 0, icon: PackageCheck, color: "bg-cyan-50 text-cyan-600" },
    { label: "Completed Requests", value: s?.completedRequests ?? 0, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-700" },
    { label: "Total Weight Collected", value: `${s?.totalCollectedWeightKg ?? 0} kg`, icon: Scale, color: "bg-teal-50 text-teal-700" },
  ];

  return (
    <DashboardShell
      allowedRole="OPERATOR"
      navItems={OPERATOR_NAV}
      title="Operator Dashboard"
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Collection Statistics (kg)</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!data?.monthlyStats?.length ? (
                  <p className="text-sm text-slate-500 py-16 text-center">No collection data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.monthlyStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="collectedWeightKg" name="Collected (kg)" fill="#059669" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Waste Category Distribution (kg)</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!data?.categoryDistribution?.length ? (
                  <p className="text-sm text-slate-500 py-16 text-center">No category distribution yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.categoryDistribution}
                        dataKey="totalWeightKg"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label
                      >
                        {data.categoryDistribution.map((_, idx) => (
                          <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Assigned Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {!data?.recentAssigned?.length ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No requests assigned to you yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-slate-100 text-left text-xs font-semibold text-slate-500">
                      <tr>
                        <th className="pb-2.5">Request #</th>
                        <th className="pb-2.5">Customer</th>
                        <th className="pb-2.5">Area</th>
                        <th className="pb-2.5">Preferred Date</th>
                        <th className="pb-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.recentAssigned.map((r) => (
                        <tr key={r._id}>
                          <td className="py-3 font-semibold">
                            <Link
                              href={`/operator/requests/${r._id}`}
                              className="text-emerald-700 hover:underline"
                            >
                              {r.requestNumber}
                            </Link>
                          </td>
                          <td className="py-3">{r.customerSnapshot.name}</td>
                          <td className="py-3">{r.areaName}, {r.city}</td>
                          <td className="py-3">{formatDate(r.preferredDate)}</td>
                          <td className="py-3">
                            <RequestStatusBadge status={r.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
