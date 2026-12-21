"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Search, PlusCircle, Eye } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CUSTOMER_NAV } from "@/components/layout/CustomerNav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { RequestStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CollectionRequestItem, PaginationMeta } from "@/types";

const STATUSES = [
  "ALL",
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

export default function CustomerRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequestItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        sortBy: "createdAt",
        sortOrder,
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
  }, [page, search, status, sortOrder]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return (
    <DashboardShell
      allowedRole="CUSTOMER"
      navItems={CUSTOMER_NAV}
      title="My Collection Requests"
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <Input
                className="pl-9"
                placeholder="Search by request number..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <Select
              className="w-44"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All Statuses" : s.replace(/_/g, " ")}
                </option>
              ))}
            </Select>
            <Select
              className="w-40"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "desc" | "asc")}
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </Select>
          </div>
          <Link href="/dashboard/request-pickup">
            <Button>
              <PlusCircle className="h-4 w-4" />
              New Request
            </Button>
          </Link>
        </div>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <TableSkeleton rows={6} />
            ) : requests.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No collection requests match your filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="p-4">Request #</th>
                      <th className="p-4">Categories</th>
                      <th className="p-4">Preferred Date</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Payment</th>
                      <th className="p-4 text-right">Fee</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {requests.map((req) => (
                      <tr key={req._id} className="hover:bg-slate-50/70">
                        <td className="p-4 font-semibold text-slate-900">
                          {req.requestNumber}
                        </td>
                        <td className="p-4 text-slate-600">
                          {req.items.map((i) => i.categoryName).join(", ")}
                        </td>
                        <td className="p-4 text-slate-600">{formatDate(req.preferredDate)}</td>
                        <td className="p-4">
                          <RequestStatusBadge status={req.status} />
                        </td>
                        <td className="p-4">
                          <PaymentStatusBadge status={req.paymentStatus} />
                        </td>
                        <td className="p-4 text-right font-medium text-slate-900">
                          {formatCurrency(req.finalFee ?? req.estimatedFee)}
                        </td>
                        <td className="p-4 text-right">
                          <Link href={`/dashboard/requests/${req._id}`}>
                            <Button size="sm" variant="outline">
                              <Eye className="h-3.5 w-3.5" />
                              Details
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
