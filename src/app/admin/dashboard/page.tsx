"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Truck,
  ClipboardList,
  Clock,
  CalendarCheck,
  CheckCircle2,
  Scale,
  Recycle,
  DollarSign,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/layout/AdminNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

const PIE_COLORS = ["#059669", "#0d9488", "#0284c7", "#d97706", "#7c3aed", "#dc2626", "#64748b"];

interface AdminDashboardData {
  summary: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollectedKg: number;
    totalRecycledWasteKg: number;
    totalNonRecycledWasteKg: number;
    totalRevenue: number;
  };
  charts: {
    wasteByCategory: { category: string; totalWeightKg: number; requestCount: number }[];
    recycledVsNonRecycled: { name: string; value: number }[];
    monthlyCollections: { month: string; totalRequests: number; completedRequests: number; collectedWeightKg: number }[];
    monthlyRevenue: { month: string; revenue: number; transactions: number }[];
    areaStats: { area: string; city: string; totalRequests: number; collectedWeightKg: number }[];
    recyclingCenterPerformance: {
      centerName: string;
      totalProcessedKg: number;
      recyclableKg: number;
      nonRecyclableKg: number;
      recyclingRate: number;
    }[];
    statusDistribution: { status: string; count: number }[];
  };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ success: boolean; data: AdminDashboardData }>("/api/dashboard/admin")
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const s = data?.summary;
  const c = data?.charts;

  const summaryCards = [
    { label: "Total Customers", value: s?.totalCustomers ?? 0, icon: Users, color: "bg-blue-50 text-blue-600" },
    { label: "Total Operators", value: s?.totalOperators ?? 0, icon: Truck, color: "bg-indigo-50 text-indigo-600" },
    { label: "Total Requests", value: s?.totalRequests ?? 0, icon: ClipboardList, color: "bg-slate-100 text-slate-700" },
    { label: "Pending Requests", value: s?.pendingRequests ?? 0, icon: Clock, color: "bg-amber-50 text-amber-600" },
    { label: "Scheduled Pickups", value: s?.scheduledPickups ?? 0, icon: CalendarCheck, color: "bg-cyan-50 text-cyan-600" },
    { label: "Completed Requests", value: s?.completedRequests ?? 0, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-700" },
    { label: "Total Waste Collected", value: `${s?.totalWasteCollectedKg ?? 0} kg`, icon: Scale, color: "bg-teal-50 text-teal-700" },
    { label: "Total Recycled Waste", value: `${s?.totalRecycledWasteKg ?? 0} kg`, icon: Recycle, color: "bg-emerald-50 text-emerald-600" },
    { label: "Total Revenue", value: formatCurrency(s?.totalRevenue ?? 0), icon: DollarSign, color: "bg-green-50 text-green-700" },
  ];

  return (
    <DashboardShell
      allowedRole="ADMIN"
      navItems={ADMIN_NAV}
      title="Admin Dashboard"
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          {/* 9 Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {summaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <Card key={card.label} className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      {card.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
                  </div>
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                </Card>
              );
            })}
          </div>

          {/* Row 1 Charts: Monthly Requests + Monthly Revenue */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Collection Requests</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!c?.monthlyCollections?.length ? (
                  <p className="text-sm text-slate-500 py-16 text-center">No monthly request data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={c.monthlyCollections}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="totalRequests" name="Total Requests" fill="#059669" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="completedRequests" name="Completed" fill="#0284c7" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Revenue (BDT)</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!c?.monthlyRevenue?.length ? (
                  <p className="text-sm text-slate-500 py-16 text-center">No paid revenue data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={c.monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue (BDT)"
                        stroke="#059669"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Row 2 Charts: Waste Category Distribution + Recycled vs Non-Recycled */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Waste Category Distribution (Collected kg)</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!c?.wasteByCategory?.length ? (
                  <p className="text-sm text-slate-500 py-16 text-center">No collected waste data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={c.wasteByCategory} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" fontSize={12} />
                      <YAxis dataKey="category" type="category" width={120} fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="totalWeightKg" name="Weight (kg)" fill="#0d9488" radius={[0, 5, 5, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recycled vs Non-Recycled Waste (kg)</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!c?.recycledVsNonRecycled?.some((x) => x.value > 0) ? (
                  <p className="text-sm text-slate-500 py-16 text-center">No recycling records yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={c.recycledVsNonRecycled}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label
                      >
                        <Cell fill="#059669" />
                        <Cell fill="#94a3b8" />
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Row 3: Status Distribution + Area-wise Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Collection Request Status Distribution</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!c?.statusDistribution?.length ? (
                  <p className="text-sm text-slate-500 py-16 text-center">No requests yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={c.statusDistribution}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label
                      >
                        {c.statusDistribution.map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Area-wise Collection Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                {!c?.areaStats?.length ? (
                  <p className="text-sm text-slate-500 py-12 text-center">No area statistics yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-slate-100 text-left text-xs font-semibold text-slate-500">
                        <tr>
                          <th className="pb-2">Area</th>
                          <th className="pb-2">City</th>
                          <th className="pb-2 text-right">Requests</th>
                          <th className="pb-2 text-right">Collected (kg)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {c.areaStats.map((a) => (
                          <tr key={`${a.area}-${a.city}`}>
                            <td className="py-2.5 font-medium">{a.area}</td>
                            <td className="py-2.5 text-slate-600">{a.city}</td>
                            <td className="py-2.5 text-right">{a.totalRequests}</td>
                            <td className="py-2.5 text-right font-semibold text-emerald-700">
                              {a.collectedWeightKg} kg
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

          {/* Recycling Center Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Recycling Center Performance</CardTitle>
            </CardHeader>
            <CardContent>
              {!c?.recyclingCenterPerformance?.length ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No recycling center processing records yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-slate-100 text-left text-xs font-semibold text-slate-500">
                      <tr>
                        <th className="pb-2.5">Recycling Center</th>
                        <th className="pb-2.5 text-right">Total Processed</th>
                        <th className="pb-2.5 text-right">Recyclable</th>
                        <th className="pb-2.5 text-right">Non-Recyclable</th>
                        <th className="pb-2.5 text-right">Recovery Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {c.recyclingCenterPerformance.map((rc) => (
                        <tr key={rc.centerName}>
                          <td className="py-3 font-medium text-slate-900">{rc.centerName}</td>
                          <td className="py-3 text-right">{rc.totalProcessedKg} kg</td>
                          <td className="py-3 text-right text-emerald-700 font-semibold">
                            {rc.recyclableKg} kg
                          </td>
                          <td className="py-3 text-right text-slate-600">{rc.nonRecyclableKg} kg</td>
                          <td className="py-3 text-right font-bold text-emerald-700">
                            {rc.recyclingRate}%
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
