"use client";

import React, { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { Search, Eye, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/layout/AdminNav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { RequestStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CollectionRequestItem, PaginationMeta, UserProfile } from "@/types";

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

const PAYMENT_STATUSES = ["ALL", "UNPAID", "PENDING", "PAID", "FAILED"];

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequestItem[]>([]);
  const [operators, setOperators] = useState<UserProfile[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<CollectionRequestItem | null>(null);
  const [operatorId, setOperatorId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const loadRequests = useCallback(async () => {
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
      if (paymentStatus !== "ALL") params.set("paymentStatus", paymentStatus);

      const res = await apiRequest<{
        success: boolean;
        data: CollectionRequestItem[];
        pagination: PaginationMeta;
      }>(`/api/requests?${params.toString()}`);

      setRequests(res.data || []);
      setPagination(res.pagination);
    } catch {
      toast.error("Failed to load collection requests.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status, paymentStatus, sortOrder]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    apiRequest<{ success: boolean; data: UserProfile[] }>(
      "/api/users/operators?status=active&limit=100"
    )
      .then((res) => setOperators(res.data || []))
      .catch(() => setOperators([]));
  }, []);

  const openManage = async (reqItem: CollectionRequestItem) => {
    try {
      const res = await apiRequest<{ success: boolean; data: CollectionRequestItem }>(
        `/api/requests/${reqItem._id}`
      );
      setSelected(res.data);
      setOperatorId(res.data.assignedOperatorId || "");
      setRejectionReason("");
    } catch {
      setSelected(reqItem);
    }
  };

  const handleApprove = async () => {
    if (!selected || !operatorId) {
      toast.error("Please select an active operator to assign.");
      return;
    }
    setActionLoading(true);
    try {
      await apiRequest(`/api/requests/${selected._id}/approve`, {
        method: "PATCH",
        body: { operatorId },
      });
      toast.success("Request approved and operator assigned!");
      setSelected(null);
      loadRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approval failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReassign = async () => {
    if (!selected || !operatorId) {
      toast.error("Please select an active operator.");
      return;
    }
    setActionLoading(true);
    try {
      await apiRequest(`/api/requests/${selected._id}/reassign`, {
        method: "PATCH",
        body: { operatorId },
      });
      toast.success("Operator reassigned.");
      setSelected(null);
      loadRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reassignment failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selected || rejectionReason.trim().length < 5) {
      toast.error("Please enter a rejection reason (at least 5 characters).");
      return;
    }
    setActionLoading(true);
    try {
      await apiRequest(`/api/requests/${selected._id}/reject`, {
        method: "PATCH",
        body: { rejectionReason: rejectionReason.trim() },
      });
      toast.success("Request rejected.");
      setSelected(null);
      loadRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Rejection failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!selected) return;
    setActionLoading(true);
    try {
      await apiRequest(`/api/requests/${selected._id}/cancel`, {
        method: "PATCH",
        body: { cancellationReason: "Cancelled by Admin" },
      });
      toast.success("Request cancelled.");
      setSelected(null);
      loadRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancellation failed.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardShell
      allowedRole="ADMIN"
      navItems={ADMIN_NAV}
      title="Manage Collection Requests"
    >
      <div className="space-y-5">
        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <Input
              className="pl-9"
              placeholder="Search request # or customer..."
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
                {s === "ALL" ? "All Request Status" : s.replace(/_/g, " ")}
              </option>
            ))}
          </Select>
          <Select
            className="w-40"
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
          >
            {PAYMENT_STATUSES.map((p) => (
              <option key={p} value={p}>
                {p === "ALL" ? "All Payment Status" : p}
              </option>
            ))}
          </Select>
          <Select
            className="w-36"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as "desc" | "asc")}
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <TableSkeleton rows={6} />
            ) : requests.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No collection requests found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="p-4">Request #</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Area</th>
                      <th className="p-4">Operator</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Payment</th>
                      <th className="p-4 text-right">Fee</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {requests.map((r) => (
                      <tr key={r._id} className="hover:bg-slate-50/70">
                        <td className="p-4 font-semibold text-slate-900">
                          {r.requestNumber}
                          <p className="text-[11px] text-slate-400 font-normal">
                            {formatDate(r.createdAt)}
                          </p>
                        </td>
                        <td className="p-4">
                          <p className="font-medium text-slate-900">{r.customerSnapshot.name}</p>
                          <p className="text-xs text-slate-500">{r.customerSnapshot.email}</p>
                        </td>
                        <td className="p-4 text-slate-600">{r.areaName}, {r.city}</td>
                        <td className="p-4 text-slate-600">
                          {r.operatorSnapshot?.name || "Unassigned"}
                        </td>
                        <td className="p-4">
                          <RequestStatusBadge status={r.status} />
                        </td>
                        <td className="p-4">
                          <PaymentStatusBadge status={r.paymentStatus} />
                        </td>
                        <td className="p-4 text-right font-semibold">
                          {formatCurrency(r.finalFee ?? r.estimatedFee)}
                        </td>
                        <td className="p-4 text-right">
                          <Button size="sm" variant="secondary" onClick={() => openManage(r)}>
                            <Eye className="h-3.5 w-3.5" />
                            Manage
                          </Button>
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

      {/* Manage Request Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.requestNumber || "Manage Request"}
        description={
          selected
            ? `${selected.customerSnapshot.name} · ${selected.areaName}, ${selected.city}`
            : undefined
        }
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <RequestStatusBadge status={selected.status} />
              <PaymentStatusBadge status={selected.paymentStatus} />
              <span className="text-xs text-slate-500 ml-auto">
                Est: {formatCurrency(selected.estimatedFee)}
                {selected.finalFee !== undefined
                  ? ` | Final: ${formatCurrency(selected.finalFee)}`
                  : ""}
              </span>
            </div>

            <div className="rounded-lg bg-slate-50 p-3.5 space-y-1">
              <p><strong>Address:</strong> {selected.pickupAddress}</p>
              <p><strong>Preferred:</strong> {formatDate(selected.preferredDate)} ({selected.preferredTimeSlot})</p>
              <p>
                <strong>Categories:</strong>{" "}
                {selected.items
                  .map(
                    (i) =>
                      `${i.categoryName} (Est ${i.estimatedWeightKg}kg${
                        i.actualWeightKg ? `, Actual ${i.actualWeightKg}kg` : ""
                      })`
                  )
                  .join(" · ")}
              </p>
            </div>

            {/* Approve & Assign OR Reassign */}
            {["REQUESTED", "APPROVED", "SCHEDULED"].includes(selected.status) && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
                <Label>
                  {selected.status === "REQUESTED"
                    ? "Select Active Operator to Approve & Assign *"
                    : "Reassign Active Operator"}
                </Label>
                <div className="flex gap-2">
                  <Select
                    value={operatorId}
                    onChange={(e) => setOperatorId(e.target.value)}
                  >
                    <option value="">-- Choose active operator --</option>
                    {operators.map((op) => (
                      <option key={op._id} value={op._id}>
                        {op.name} ({op.email})
                      </option>
                    ))}
                  </Select>
                  {selected.status === "REQUESTED" ? (
                    <Button loading={actionLoading} onClick={handleApprove}>
                      <CheckCircle2 className="h-4 w-4" />
                      Approve
                    </Button>
                  ) : (
                    <Button loading={actionLoading} onClick={handleReassign}>
                      <RefreshCw className="h-4 w-4" />
                      Reassign
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Reject before collection */}
            {["REQUESTED", "APPROVED"].includes(selected.status) && (
              <div className="rounded-xl border border-red-200 bg-red-50/40 p-4 space-y-3">
                <Label>Reject Request (Enter Reason)</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explain why this request is rejected..."
                />
                <div className="flex justify-between items-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    loading={actionLoading}
                    onClick={handleCancel}
                  >
                    Cancel Request
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    loading={actionLoading}
                    onClick={handleReject}
                  >
                    <XCircle className="h-4 w-4" />
                    Reject Request
                  </Button>
                </div>
              </div>
            )}

            {/* Recycling Records summary if present */}
            {selected.recyclingRecords && selected.recyclingRecords.length > 0 && (
              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <p className="font-semibold text-slate-900">Recycling Breakdown</p>
                {selected.recyclingRecords.map((rec) => (
                  <div key={rec._id} className="flex justify-between text-xs">
                    <span>
                      {rec.categoryName} ({rec.recyclingCenterName || "General"})
                    </span>
                    <span className="font-semibold text-emerald-700">
                      Recyclable: {rec.recyclableWeightKg}kg / Non-Recyclable:{" "}
                      {rec.nonRecyclableWeightKg}kg [{rec.processingStatus}]
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}
