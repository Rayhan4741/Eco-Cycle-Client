"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Search, Eye } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { OPERATOR_NAV } from "@/components/layout/OperatorNav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { RequestStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { CollectionRequestItem, PaginationMeta } from "@/types";

const OP_STATUSES = [
  "ALL",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

export default function OperatorRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequestItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);

  const loadAssigned = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      if (search.trim()) params.set("search", search.trim());
      if (status !== "ALL") params.set("status", status);

      const res = await apiRequest<{
        success: boolean;
        data: CollectionRequestItem[];
        pagination: PaginationMeta;
      }>(`/api/requests?${params.toString()}`);

      setRequests(res.data || []);
      setPagination(res.pagination);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    loadAssigned();
  }, [loadAssigned]);

  return (
    <DashboardShell
      allowedRole="OPERATOR"
      navItems={OPERATOR_NAV}
      title="My Assigned Requests"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <Input
              className="pl-9"
              placeholder="Search request #, customer, or area..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select
            className="w-48"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            {OP_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === "ALL" ? "All Statuses" : s.replace(/_/g, " ")}
              </option>
            ))}
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <TableSkeleton rows={6} />
            ) : requests.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No assigned collection requests found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="p-4">Request #</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Pickup Address</th>
                      <th className="p-4">Preferred Date</th>
                      <th className="p-4">Categories</th>
                      <th className="p-4">Est. Weight</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {requests.map((r) => (
                      <tr key={r._id} className="hover:bg-slate-50/70">
                        <td className="p-4 font-semibold text-slate-900">{r.requestNumber}</td>
                        <td className="p-4">{r.customerSnapshot.name}</td>
                        <td className="p-4 text-slate-600 max-w-[200px] truncate">
                          {r.pickupAddress}, {r.areaName}
                        </td>
                        <td className="p-4 text-slate-600">{formatDate(r.preferredDate)}</td>
                        <td className="p-4 text-slate-600">
                          {r.items.map((i) => i.categoryName).join(", ")}
                        </td>
                        <td className="p-4 font-medium">{r.estimatedWeightTotalKg} kg</td>
                        <td className="p-4 space-x-1">
                          <RequestStatusBadge status={r.status} />
                          <PaymentStatusBadge status={r.paymentStatus} />
                        </td>
                        <td className="p-4 text-right">
                          <Link href={`/operator/requests/${r._id}`}>
                            <Button size="sm" variant="secondary">
                              <Eye className="h-3.5 w-3.5" />
                              Manage
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="px-4 pb-4">
              <Pagination pagination={pagination} onPageChange={setPage} />
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
