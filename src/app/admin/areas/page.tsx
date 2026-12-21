"use client";

import React, { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/layout/AdminNav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import type { CollectionArea, PaginationMeta } from "@/types";

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<CollectionArea[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CollectionArea | null>(null);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CollectionArea | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAreas = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        includeInactive: "true",
        page: String(page),
        limit: "15",
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await apiRequest<{
        success: boolean;
        data: CollectionArea[];
        pagination: PaginationMeta;
      }>(`/api/areas?${params.toString()}`);

      setAreas(res.data || []);
      setPagination(res.pagination);
    } catch {
      toast.error("Failed to load collection areas.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadAreas();
  }, [loadAreas]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCity("");
    setDescription("");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (area: CollectionArea) => {
    setEditing(area);
    setName(area.name);
    setCity(area.city);
    setDescription(area.description || "");
    setIsActive(area.isActive);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { name, city, description, isActive };
      if (editing) {
        await apiRequest(`/api/areas/${editing._id}`, { method: "PATCH", body });
        toast.success("Service area updated.");
      } else {
        await apiRequest("/api/areas", { method: "POST", body });
        toast.success("Service area created.");
      }
      setModalOpen(false);
      loadAreas();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save area.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiRequest<{ success: boolean; message: string }>(
        `/api/areas/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      toast.success(res.message);
      setDeleteTarget(null);
      loadAreas();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete area.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell
      allowedRole="ADMIN"
      navItems={ADMIN_NAV}
      title="Manage Collection Areas"
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <Input
              className="pl-9"
              placeholder="Search area or city..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Service Area
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <TableSkeleton rows={5} />
            ) : areas.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No service areas found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="p-4">Area Name</th>
                      <th className="p-4">City / District</th>
                      <th className="p-4">Description</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {areas.map((a) => (
                      <tr key={a._id} className="hover:bg-slate-50/70">
                        <td className="p-4 font-semibold text-slate-900">{a.name}</td>
                        <td className="p-4 text-slate-700">{a.city}</td>
                        <td className="p-4 text-slate-600">{a.description || "—"}</td>
                        <td className="p-4">
                          <Badge
                            className={
                              a.isActive
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }
                          >
                            {a.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <Button size="sm" variant="outline" onClick={() => openEdit(a)}>
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setDeleteTarget(a)}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Collection Area" : "Add Collection Area"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Label>Area Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <Label>City or District *</Label>
            <Input value={city} onChange={(e) => setCity(e.target.value)} required />
          </div>
          <div>
            <Label>Short Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              id="area-active"
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
            <Label htmlFor="area-active" className="mb-0">
              Active service area
            </Label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save Changes" : "Create Area"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete or Deactivate Service Area"
        message={`Unused areas will be deleted; areas referenced by existing collection requests will be deactivated.`}
        confirmLabel="Proceed"
        destructive
        loading={deleting}
      />
    </DashboardShell>
  );
}
