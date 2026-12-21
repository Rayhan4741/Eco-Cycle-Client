"use client";

import React, { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { Recycle, CheckCircle2, Save } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { OPERATOR_NAV } from "@/components/layout/OperatorNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import {
  RequestStatusBadge,
  PaymentStatusBadge,
  ProcessingStatusBadge,
} from "@/components/ui/badge";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import type { CollectionRequestItem, RecyclingCenter } from "@/types";

interface CategoryFormState {
  recyclableWeightKg: string;
  nonRecyclableWeightKg: string;
  recyclingCenterId: string;
  processingNotes: string;
  processingStatus: "PENDING" | "PROCESSED";
}

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState<CollectionRequestItem[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [forms, setForms] = useState<Record<string, CategoryFormState>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, centerRes] = await Promise.all([
        apiRequest<{ success: boolean; data: CollectionRequestItem[] }>("/api/recycling"),
        apiRequest<{ success: boolean; data: RecyclingCenter[] }>("/api/recycling-centers"),
      ]);
      const list = recRes.data || [];
      setRequests(list);
      setCenters(centerRes.data || []);

      const nextForms: Record<string, CategoryFormState> = {};
      for (const r of list) {
        for (const item of r.items) {
          const key = `${r._id}:${item.categoryId}`;
          const existing = r.recyclingRecords?.find(
            (rec) => rec.categoryId === item.categoryId
          );
          const actual = item.actualWeightKg || 0;
          nextForms[key] = {
            recyclableWeightKg: existing ? String(existing.recyclableWeightKg) : String(actual),
            nonRecyclableWeightKg: existing ? String(existing.nonRecyclableWeightKg) : "0",
            recyclingCenterId: existing?.recyclingCenterId || "",
            processingNotes: existing?.processingNotes || "",
            processingStatus: existing?.processingStatus || "PROCESSED",
          };
        }
      }
      setForms(nextForms);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load recycling workspace.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateForm = (key: string, field: keyof CategoryFormState, value: string) => {
    setForms((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  };

  const handleSaveRecord = async (
    requestId: string,
    categoryId: string,
    actualWeightKg: number
  ) => {
    const key = `${requestId}:${categoryId}`;
    const f = forms[key];
    if (!f) return;

    const rec = Number(f.recyclableWeightKg);
    const nonRec = Number(f.nonRecyclableWeightKg);
    if (Number.isNaN(rec) || Number.isNaN(nonRec) || rec < 0 || nonRec < 0) {
      toast.error("Weights must be valid non-negative numbers.");
      return;
    }
    if (Math.abs(rec + nonRec - actualWeightKg) > 0.01) {
      toast.error(
        `Recyclable (${rec} kg) + Non-Recyclable (${nonRec} kg) must equal Actual Weight (${actualWeightKg} kg).`
      );
      return;
    }

    setSavingKey(key);
    try {
      await apiRequest(`/api/recycling/${requestId}`, {
        method: "POST",
        body: {
          categoryId,
          recyclableWeightKg: rec,
          nonRecyclableWeightKg: nonRec,
          recyclingCenterId: f.recyclingCenterId,
          processingNotes: f.processingNotes,
          processingStatus: f.processingStatus,
        },
      });
      toast.success("Recycling record saved.");
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save recycling record.");
    } finally {
      setSavingKey(null);
    }
  };

  const handleCompleteRequest = async (requestId: string) => {
    setCompletingId(requestId);
    try {
      await apiRequest(`/api/recycling/${requestId}/complete`, { method: "PATCH" });
      toast.success("Collection request marked as COMPLETED!");
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cannot complete request yet.");
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <DashboardShell
      allowedRole="OPERATOR"
      navItems={OPERATOR_NAV}
      title="Waste Sorting & Recycling"
    >
      {loading ? (
        <DashboardSkeleton />
      ) : requests.length === 0 ? (
        <Card className="p-12 text-center space-y-2">
          <Recycle className="h-10 w-10 text-emerald-500 mx-auto" />
          <p className="font-semibold text-slate-900">No Paid Requests Ready for Recycling</p>
          <p className="text-sm text-slate-500">
            Recycling records can be entered once a customer completes payment for their collected waste.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {requests.map((req) => {
            const allProcessed = req.items.every((item) =>
              req.recyclingRecords?.some(
                (rec) =>
                  rec.categoryId === item.categoryId &&
                  rec.processingStatus === "PROCESSED"
              )
            );

            return (
              <Card key={req._id}>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-slate-100">
                  <div>
                    <CardTitle className="text-lg">{req.requestNumber}</CardTitle>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Customer: {req.customerSnapshot.name} · Actual Total:{" "}
                      {req.actualWeightTotalKg} kg
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <RequestStatusBadge status={req.status} />
                    <PaymentStatusBadge status={req.paymentStatus} />
                    {req.status === "PAID" && (
                      <Button
                        size="sm"
                        disabled={!allProcessed}
                        loading={completingId === req._id}
                        onClick={() => handleCompleteRequest(req._id)}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Mark Completed
                      </Button>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-4">
                  {req.items.map((item) => {
                    const key = `${req._id}:${item.categoryId}`;
                    const f = forms[key];
                    const existing = req.recyclingRecords?.find(
                      (r) => r.categoryId === item.categoryId
                    );
                    const actual = item.actualWeightKg || 0;
                    const isCompleted = req.status === "COMPLETED";

                    return (
                      <div
                        key={item.categoryId}
                        className="rounded-xl border border-slate-200 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="font-semibold text-slate-900">
                              {item.categoryName}
                            </h4>
                            <p className="text-xs text-slate-500">
                              Actual Collected Weight: <strong>{actual} kg</strong>
                            </p>
                          </div>
                          {existing && (
                            <ProcessingStatusBadge status={existing.processingStatus} />
                          )}
                        </div>

                        {f && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                            <div>
                              <Label>Recyclable (kg)</Label>
                              <Input
                                type="number"
                                min="0"
                                step="0.1"
                                disabled={isCompleted}
                                value={f.recyclableWeightKg}
                                onChange={(e) =>
                                  updateForm(key, "recyclableWeightKg", e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <Label>Non-Recyclable (kg)</Label>
                              <Input
                                type="number"
                                min="0"
                                step="0.1"
                                disabled={isCompleted}
                                value={f.nonRecyclableWeightKg}
                                onChange={(e) =>
                                  updateForm(key, "nonRecyclableWeightKg", e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <Label>Recycling Center</Label>
                              <Select
                                disabled={isCompleted}
                                value={f.recyclingCenterId}
                                onChange={(e) =>
                                  updateForm(key, "recyclingCenterId", e.target.value)
                                }
                              >
                                <option value="">-- Optional --</option>
                                {centers.map((c) => (
                                  <option key={c._id} value={c._id}>
                                    {c.name}
                                  </option>
                                ))}
                              </Select>
                            </div>
                            <div>
                              <Label>Status</Label>
                              <Select
                                disabled={isCompleted}
                                value={f.processingStatus}
                                onChange={(e) =>
                                  updateForm(key, "processingStatus", e.target.value)
                                }
                              >
                                <option value="PENDING">PENDING</option>
                                <option value="PROCESSED">PROCESSED</option>
                              </Select>
                            </div>
                            {!isCompleted && (
                              <Button
                                type="button"
                                size="default"
                                loading={savingKey === key}
                                onClick={() =>
                                  handleSaveRecord(req._id, item.categoryId, actual)
                                }
                              >
                                <Save className="h-4 w-4" />
                                Save
                              </Button>
                            )}
                          </div>
                        )}

                        {f && !isCompleted && (
                          <div>
                            <Label>Processing Notes (Optional)</Label>
                            <Input
                              value={f.processingNotes}
                              onChange={(e) =>
                                updateForm(key, "processingNotes", e.target.value)
                              }
                              placeholder="Sorting quality, contamination notes..."
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
