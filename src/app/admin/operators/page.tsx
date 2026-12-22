"use client";

import React, { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { UserPlus, Search, Power, Trash2, Eye, Pencil } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/layout/AdminNav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Badge, RequestStatusBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ImageUploadField } from "@/components/ui/image-upload";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { CollectionRequestItem, PaginationMeta, UserProfile } from "@/types";

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState<UserProfile[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);

  const [detailModal, setDetailModal] = useState<{
    operator: UserProfile;
    assignedRequests: CollectionRequestItem[];
  } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [editTarget, setEditTarget] = useState<UserProfile | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editActive, setEditActive] = useState(true);
  const [updating, setUpdating] = useState(false);

  const loadOperators = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
        status: statusFilter,
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await apiRequest<{
        success: boolean;
        data: UserProfile[];
        pagination: PaginationMeta;
      }>(`/api/users/operators?${params.toString()}`);

      setOperators(res.data || []);
      setPagination(res.pagination);
    } catch {
      toast.error("Failed to load operators.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    loadOperators();
  }, [loadOperators]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await apiRequest("/api/users/operators", {
        method: "POST",
        body: { name, email, phone, password },
      });
      toast.success("Operator account created successfully.");
      setCreateOpen(false);
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      loadOperators();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create operator.");
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (op: UserProfile) => {
    setEditTarget(op);
    setEditName(op.name || "");
    setEditPhone(op.phone || "");
    setEditAddress(op.address || "");
    setEditImage(op.image || "");
    setEditActive(op.isActive);
  };

  const handleUpdateOperator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setUpdating(true);
    try {
      await apiRequest(`/api/users/operators/${editTarget._id}`, {
        method: "PATCH",
        body: {
          name: editName.trim(),
          phone: editPhone.trim(),
          address: editAddress.trim(),
          image: editImage.trim(),
          isActive: editActive,
        },
      });
      toast.success("Operator updated successfully.");
      setEditTarget(null);
      loadOperators();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update operator.");
    } finally {
      setUpdating(false);
    }
  };

  const toggleActive = async (op: UserProfile) => {
    try {
      await apiRequest(`/api/users/operators/${op._id}`, {
        method: "PATCH",
        body: { isActive: !op.isActive },
      });
      toast.success(
        op.isActive ? "Operator deactivated." : "Operator reactivated."
      );
      loadOperators();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update operator.");
    }
  };

  const openDetails = async (opId: string) => {
    try {
      const res = await apiRequest<{
        success: boolean;
        data: {
          operator: UserProfile;
          assignedRequests: CollectionRequestItem[];
        };
      }>(`/api/users/operators/${opId}`);
      setDetailModal(res.data);
    } catch {
      toast.error("Failed to load operator details.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiRequest<{ success: boolean; message: string }>(
        `/api/users/operators/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      toast.success(res.message);
      setDeleteTarget(null);
      loadOperators();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove operator.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell
      allowedRole="ADMIN"
      navItems={ADMIN_NAV}
      title="Manage Operators"
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <Input
                className="pl-9"
                placeholder="Search name, email, or phone..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <Select
              className="w-40"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </Select>
          </div>

          <Button onClick={() => setCreateOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Create Operator
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <TableSkeleton rows={5} />
            ) : operators.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No operator accounts found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="p-4">Operator</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Assigned</th>
                      <th className="p-4">Completed</th>
                      <th className="p-4">Collected (kg)</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {operators.map((op) => (
                      <tr key={op._id} className="hover:bg-slate-50/70">
                        <td className="p-4">
                          <p className="font-semibold text-slate-900">{op.name}</p>
                          <p className="text-xs text-slate-500">{op.email}</p>
                        </td>
                        <td className="p-4 text-slate-600">{op.phone || "—"}</td>
                        <td className="p-4 font-medium">{op.stats?.totalAssigned ?? 0}</td>
                        <td className="p-4 font-medium text-emerald-700">
                          {op.stats?.completedCount ?? 0}
                        </td>
                        <td className="p-4 font-medium">
                          {op.stats?.totalWeightCollectedKg ?? 0} kg
                        </td>
                        <td className="p-4">
                          <Badge
                            className={
                              op.isActive
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                : "bg-red-50 text-red-700 border-red-200"
                            }
                          >
                            {op.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="p-4 text-right space-x-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openDetails(op._id)}
                            title="View details"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(op)}
                            title="Edit operator"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleActive(op)}
                            title={op.isActive ? "Deactivate" : "Activate"}
                          >
                            <Power className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setDeleteTarget(op)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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

      {/* Create Operator Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Operator Account"
        description="Only Admins can provision Operator accounts."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <Label>Full Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <Label>Email Address *</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Label>Phone Number *</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </div>
          <div>
            <Label>Temporary Password *</Label>
            <Input
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Create Operator
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Operator Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Operator Information"
        description={editTarget?.email}
      >
        <form onSubmit={handleUpdateOperator} className="space-y-4">
          <div>
            <Label>Full Name *</Label>
            <Input value={editName} onChange={(e) => setEditName(e.target.value)} required />
          </div>
          <div>
            <Label>Phone Number *</Label>
            <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} required />
          </div>
          <div>
            <Label>Hub / Address</Label>
            <Input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} />
          </div>
          <div>
            <Label>Operator Profile Image (Optional)</Label>
            <ImageUploadField
              value={editImage}
              onChange={setEditImage}
              folder="ecocycle/operators"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              id="op-edit-active"
              type="checkbox"
              checked={editActive}
              onChange={(e) => setEditActive(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
            <Label htmlFor="op-edit-active" className="mb-0">
              Account Active
            </Label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={updating}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Operator Details Modal */}
      <Modal
        open={Boolean(detailModal)}
        onClose={() => setDetailModal(null)}
        title={detailModal?.operator.name || "Operator Details"}
        description={detailModal?.operator.email}
        maxWidth="max-w-2xl"
      >
        {detailModal && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 rounded-lg p-3">
              <p><strong>Phone:</strong> {detailModal.operator.phone || "—"}</p>
              <p><strong>Status:</strong> {detailModal.operator.isActive ? "Active" : "Inactive"}</p>
            </div>
            <h4 className="text-sm font-semibold text-slate-900">
              Assigned Collection Requests ({detailModal.assignedRequests.length})
            </h4>
            {detailModal.assignedRequests.length === 0 ? (
              <p className="text-sm text-slate-500">No assigned requests yet.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {detailModal.assignedRequests.map((r) => (
                  <div
                    key={r._id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{r.requestNumber}</p>
                      <p className="text-slate-500">
                        {r.areaName} · {formatDate(r.preferredDate)}
                      </p>
                    </div>
                    <RequestStatusBadge status={r.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete or Deactivate Operator"
        message={`If "${deleteTarget?.name}" has existing collection records, the account will be deactivated instead of deleted.`}
        confirmLabel="Proceed"
        destructive
        loading={deleting}
      />
    </DashboardShell>
  );
}
