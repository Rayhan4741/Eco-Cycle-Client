"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarCheck,
  Scale,
  Calculator,
  Recycle,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { OPERATOR_NAV } from "@/components/layout/OperatorNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { RequestStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { ImageUploadField } from "@/components/ui/image-upload";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CollectionRequestItem } from "@/types";

const TIME_SLOTS = [
  "09:00 AM - 11:00 AM",
  "11:00 AM - 01:00 PM",
  "02:00 PM - 04:00 PM",
  "04:00 PM - 06:00 PM",
];

export default function OperatorRequestDetailPage() {
  const params = useParams();
  const id = String(params?.id || "");
  const [reqData, setReqData] = useState<CollectionRequestItem | null>(null);
  const [loading, setLoading] = useState(true);

  // Schedule state
  const [confirmedDate, setConfirmedDate] = useState("");
  const [confirmedSlot, setConfirmedSlot] = useState(TIME_SLOTS[0]);
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Collection state
  const [actualWeights, setActualWeights] = useState<Record<string, string>>({});
  const [proofImage, setProofImage] = useState("");
  const [collectionNotes, setCollectionNotes] = useState("");
  const [savingCollection, setSavingCollection] = useState(false);

  // Confirm fee state
  const [confirmingFee, setConfirmingFee] = useState(false);

  const loadRequest = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ success: boolean; data: CollectionRequestItem }>(
        `/api/requests/${id}`
      );
      const r = res.data;
      setReqData(r);
      setConfirmedDate(
        (r.confirmedPickupDate || r.preferredDate || "").slice(0, 10)
      );
      setConfirmedSlot(r.confirmedTimeSlot || r.preferredTimeSlot || TIME_SLOTS[0]);
      setProofImage(r.collectionProofImage || "");
      setCollectionNotes(r.collectionNotes || "");

      const weights: Record<string, string> = {};
      for (const item of r.items) {
        weights[item.categoryId] = String(
          item.actualWeightKg ?? item.estimatedWeightKg
        );
      }
      setActualWeights(weights);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load request.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) loadRequest();
  }, [id, loadRequest]);

  const handleConfirmSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSchedule(true);
    try {
      await apiRequest(`/api/requests/${id}/schedule`, {
        method: "PATCH",
        body: {
          confirmedPickupDate: confirmedDate,
          confirmedTimeSlot: confirmedSlot,
        },
      });
      toast.success("Pickup schedule confirmed! Customer has been notified.");
      loadRequest();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to confirm schedule.");
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleRecordCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqData) return;

    const itemsPayload = reqData.items.map((item) => ({
      categoryId: item.categoryId,
      actualWeightKg: Number(actualWeights[item.categoryId]),
    }));

    for (const item of itemsPayload) {
      if (!item.actualWeightKg || item.actualWeightKg <= 0) {
        toast.error("All actual weights must be valid positive numbers.");
        return;
      }
    }

    setSavingCollection(true);
    try {
      await apiRequest(`/api/requests/${id}/collect`, {
        method: "PATCH",
        body: {
          items: itemsPayload,
          collectionProofImage: proofImage,
          collectionNotes,
        },
      });
      toast.success("Waste collection recorded! Next, confirm the backend final fee.");
      loadRequest();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to record collection.");
    } finally {
      setSavingCollection(false);
    }
  };

  const handleConfirmFinalFee = async () => {
    setConfirmingFee(true);
    try {
      const res = await apiRequest<{ success: boolean; message: string }>(
        `/api/requests/${id}/confirm-fee`,
        { method: "PATCH" }
      );
      toast.success(res.message);
      loadRequest();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to confirm final fee.");
    } finally {
      setConfirmingFee(false);
    }
  };

  const calculatedPreview =
    reqData?.items.reduce(
      (sum, item) =>
        sum + (item.actualWeightKg || 0) * item.unitPricePerKg,
      0
    ) ?? 0;

  return (
    <DashboardShell
      allowedRole="OPERATOR"
      navItems={OPERATOR_NAV}
      title="Manage Assigned Pickup"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/operator/requests"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Assigned Requests
          </Link>
          {reqData?.status === "PAID" && (
            <Link href="/operator/recycling">
              <Button>
                <Recycle className="h-4 w-4" />
                Proceed to Recycling Workspace
              </Button>
            </Link>
          )}
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : !reqData ? (
          <Card className="p-10 text-center text-slate-500">Request not found.</Card>
        ) : (
          <div className="space-y-6">
            {/* Step 1: Request Information */}
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-lg">{reqData.requestNumber}</CardTitle>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Customer: {reqData.customerSnapshot.name} ({reqData.customerSnapshot.phone || reqData.customerSnapshot.email})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <RequestStatusBadge status={reqData.status} />
                  <PaymentStatusBadge status={reqData.paymentStatus} />
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="rounded-lg bg-slate-50 p-4 space-y-1">
                  <p className="font-semibold text-slate-900">Pickup Address</p>
                  <p className="text-slate-600">{reqData.pickupAddress}</p>
                  <p className="text-slate-600">
                    {reqData.areaName}, {reqData.city}
                  </p>
                  <p className="text-slate-600">
                    <strong>Preferred:</strong> {formatDate(reqData.preferredDate)} ({reqData.preferredTimeSlot})
                  </p>
                  {reqData.additionalInstructions && (
                    <p className="text-slate-600">
                      <strong>Instructions:</strong> {reqData.additionalInstructions}
                    </p>
                  )}
                </div>
                <div className="rounded-lg bg-slate-50 p-4 space-y-1.5">
                  <p className="font-semibold text-slate-900">Requested Waste Categories</p>
                  {reqData.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs">
                      <span>
                        {item.categoryName} (Unit: {formatCurrency(item.unitPricePerKg)}/kg)
                      </span>
                      <span className="font-semibold">
                        Est: {item.estimatedWeightKg} kg
                        {item.actualWeightKg ? ` | Actual: ${item.actualWeightKg} kg` : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Step 2: Confirm Pickup Schedule */}
            {["APPROVED", "SCHEDULED"].includes(reqData.status) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarCheck className="h-5 w-5 text-emerald-600" />
                    Step 2: Confirm Pickup Schedule
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleConfirmSchedule} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                    <div>
                      <Label>Confirmed Pickup Date *</Label>
                      <Input
                        type="date"
                        min="2020-01-01"
                        max="2035-12-31"
                        value={confirmedDate}
                        onChange={(e) => setConfirmedDate(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label>Pickup Time Slot *</Label>
                      <Select
                        value={confirmedSlot}
                        onChange={(e) => setConfirmedSlot(e.target.value)}
                      >
                        {TIME_SLOTS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </Select>
                    </div>
                    <Button type="submit" loading={savingSchedule}>
                      {reqData.status === "SCHEDULED" ? "Update Schedule" : "Confirm Schedule"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Record Waste Collection */}
            {reqData.status === "SCHEDULED" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Scale className="h-5 w-5 text-emerald-600" />
                    Step 3: Record Actual Collected Waste
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleRecordCollection} className="space-y-4">
                    <div className="space-y-3">
                      {reqData.items.map((item) => (
                        <div
                          key={item.categoryId}
                          className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center rounded-lg border border-slate-200 p-3.5"
                        >
                          <div>
                            <p className="font-semibold text-sm text-slate-900">
                              {item.categoryName}
                            </p>
                            <p className="text-xs text-slate-500">
                              Est: {item.estimatedWeightKg} kg · Locked rate:{" "}
                              {formatCurrency(item.unitPricePerKg)}/kg
                            </p>
                          </div>
                          <div className="sm:col-span-2">
                            <Label>Actual Collected Weight (kg) *</Label>
                            <Input
                              type="number"
                              min="0.1"
                              step="0.1"
                              value={actualWeights[item.categoryId] || ""}
                              onChange={(e) =>
                                setActualWeights((prev) => ({
                                  ...prev,
                                  [item.categoryId]: e.target.value,
                                }))
                              }
                              required
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div>
                      <Label>Collection Proof Image (Optional)</Label>
                      <ImageUploadField
                        value={proofImage}
                        onChange={setProofImage}
                        folder="ecocycle/collection-proofs"
                      />
                    </div>

                    <div>
                      <Label>Collection Notes (Optional)</Label>
                      <Textarea
                        value={collectionNotes}
                        onChange={(e) => setCollectionNotes(e.target.value)}
                        placeholder="Condition of waste, weighing notes..."
                      />
                    </div>

                    <Button type="submit" loading={savingCollection}>
                      Save Actual Weights &amp; Mark COLLECTED
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Step 4: Confirm Backend Final Fee Calculation */}
            {reqData.status === "COLLECTED" && (
              <Card className="border-emerald-200 bg-emerald-50/40">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-900">
                    <Calculator className="h-5 w-5 text-emerald-600" />
                    Step 4: Confirm Backend Final Fee Calculation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-slate-700">
                    Final fee is calculated automatically on the backend using recorded actual
                    weights and locked Admin unit prices. Operators cannot modify unit prices.
                  </p>
                  <div className="rounded-lg bg-white border border-emerald-200 p-4 space-y-2 text-sm">
                    {reqData.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>
                          {item.categoryName}: {item.actualWeightKg} kg ×{" "}
                          {formatCurrency(item.unitPricePerKg)}
                        </span>
                        <span className="font-semibold">
                          {formatCurrency((item.actualWeightKg || 0) * item.unitPricePerKg)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-2 border-t border-slate-100 text-base font-bold text-emerald-800">
                      <span>Calculated Final Fee</span>
                      <span>{formatCurrency(calculatedPreview)}</span>
                    </div>
                  </div>

                  <Button loading={confirmingFee} onClick={handleConfirmFinalFee}>
                    Confirm Final Fee &amp; Request Customer Payment
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
