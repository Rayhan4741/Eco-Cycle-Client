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
import { ImageUploadField } from "@/components/ui/image-upload";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { PaginationMeta, WasteCategory } from "@/types";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WasteCategory | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [pricePerKg, setPricePerKg] = useState("15");
  const [examplesText, setExamplesText] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<WasteCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        includeInactive: "true",
        page: String(page),
        limit: "12",
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await apiRequest<{
        success: boolean;
        data: WasteCategory[];
        pagination: PaginationMeta;
      }>(`/api/categories?${params.toString()}`);

      setCategories(res.data || []);
      setPagination(res.pagination);
    } catch {
      toast.error("Failed to load waste categories.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setImage("");
    setPricePerKg("15");
    setExamplesText("");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (cat: WasteCategory) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setImage(cat.image);
    setPricePerKg(String(cat.pricePerKg));
    setExamplesText((cat.acceptedExamples || []).join(", "));
    setIsActive(cat.isActive);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image.trim()) {
      toast.error("Category image URL is required.");
      return;
    }

    const acceptedExamples = examplesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const body = {
        name: name.trim(),
        description: description.trim(),
        image: image.trim(),
        pricePerKg: Number(pricePerKg),
        acceptedExamples,
        isActive,
      };

      if (editing) {
        await apiRequest(`/api/categories/${editing._id}`, {
          method: "PATCH",
          body,
        });
        toast.success("Waste category updated.");
      } else {
        await apiRequest("/api/categories", {
          method: "POST",
          body,
        });
        toast.success("Waste category created.");
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiRequest<{ success: boolean; message: string }>(
        `/api/categories/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      toast.success(res.message);
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete category.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell
      allowedRole="ADMIN"
      navItems={ADMIN_NAV}
      title="Manage Waste Categories"
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <Input
              className="pl-9"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Waste Category
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <TableSkeleton rows={5} />
            ) : categories.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No waste categories found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="p-4">Category</th>
                      <th className="p-4">Price / kg</th>
                      <th className="p-4">Examples</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {categories.map((cat) => (
                      <tr key={cat._id} className="hover:bg-slate-50/70">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="h-11 w-14 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-slate-900">{cat.name}</p>
                              <p className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                                {cat.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-semibold text-emerald-700">
                          {formatCurrency(cat.pricePerKg)}/kg
                        </td>
                        <td className="p-4 text-xs text-slate-600 max-w-xs truncate">
                          {(cat.acceptedExamples || []).join(", ") || "—"}
                        </td>
                        <td className="p-4">
                          <Badge
                            className={
                              cat.isActive
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }
                          >
                            {cat.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <Button size="sm" variant="outline" onClick={() => openEdit(cat)}>
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setDeleteTarget(cat)}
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
        title={editing ? "Edit Waste Category" : "Create Waste Category"}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Label>Category Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <Label>Description *</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <div>
            <Label>Category Image *</Label>
            <ImageUploadField
              value={image}
              onChange={setImage}
              folder="ecocycle/categories"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Price per kg (BDT) *</Label>
              <Input
                type="number"
                min="0"
                step="0.5"
                value={pricePerKg}
                onChange={(e) => setPricePerKg(e.target.value)}
                required
              />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input
                id="cat-active"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              <Label htmlFor="cat-active" className="mb-0">
                Active (visible to customers)
              </Label>
            </div>
          </div>
          <div>
            <Label>Accepted Waste Examples (comma-separated)</Label>
            <Input
              value={examplesText}
              onChange={(e) => setExamplesText(e.target.value)}
              placeholder="PET bottles, HDPE containers, Plastic crates"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save Changes" : "Create Category"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete or Deactivate Category"
        message={`If "${deleteTarget?.name}" has been used in existing collection requests, it will be deactivated to preserve historical records. Otherwise it will be permanently deleted.`}
        confirmLabel="Proceed"
        destructive
        loading={deleting}
      />
    </DashboardShell>
  );
}
