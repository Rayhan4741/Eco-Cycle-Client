"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Check,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Package,
  MapPin,
  ClipboardCheck,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CUSTOMER_NAV } from "@/components/layout/CustomerNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { ImageUploadField } from "@/components/ui/image-upload";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { cn, formatCurrency } from "@/lib/utils";
import type { CollectionArea, CollectionRequestItem, WasteCategory } from "@/types";

interface SelectedItemState {
  category: WasteCategory;
  estimatedWeightKg: string;
  description: string;
  wasteImageUrl: string;
}

const TIME_SLOTS = [
  "09:00 AM - 11:00 AM",
  "11:00 AM - 01:00 PM",
  "02:00 PM - 04:00 PM",
  "04:00 PM - 06:00 PM",
];

const STEPS = [
  { num: 1, title: "Select Categories" },
  { num: 2, title: "Estimated Quantity" },
  { num: 3, title: "Pickup Information" },
  { num: 4, title: "Review Request" },
  { num: 5, title: "Confirmation" },
];

export default function RequestPickupPage() {
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<CollectionArea[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedItems, setSelectedItems] = useState<Record<string, SelectedItemState>>({});
  const [pickupAddress, setPickupAddress] = useState("");
  const [areaId, setAreaId] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0]);
  const [additionalInstructions, setAdditionalInstructions] = useState("");
  const [createdRequest, setCreatedRequest] = useState<CollectionRequestItem | null>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<{ success: boolean; data: WasteCategory[] }>("/api/categories?limit=50", { auth: false }),
      apiRequest<{ success: boolean; data: CollectionArea[] }>("/api/areas?limit=100", { auth: false }),
    ])
      .then(([catRes, areaRes]) => {
        setCategories(catRes.data || []);
        setAreas(areaRes.data || []);
      })
      .catch(() => toast.error("Failed to load waste categories or service areas."))
      .finally(() => setLoadingInit(false));
  }, []);

  const toggleCategory = (cat: WasteCategory) => {
    setSelectedItems((prev) => {
      const next = { ...prev };
      if (next[cat._id]) {
        delete next[cat._id];
      } else {
        next[cat._id] = {
          category: cat,
          estimatedWeightKg: "5",
          description: "",
          wasteImageUrl: "",
        };
      }
      return next;
    });
  };

  const updateItemField = (
    catId: string,
    field: "estimatedWeightKg" | "description" | "wasteImageUrl",
    value: string
  ) => {
    setSelectedItems((prev) => ({
      ...prev,
      [catId]: {
        ...prev[catId],
        [field]: value,
      },
    }));
  };

  const selectedList = Object.values(selectedItems);
  const selectedArea = areas.find((a) => a._id === areaId);

  const estimatedTotalWeight = selectedList.reduce(
    (sum, item) => sum + (Number(item.estimatedWeightKg) || 0),
    0
  );
  const estimatedTotalFee = selectedList.reduce(
    (sum, item) =>
      sum + (Number(item.estimatedWeightKg) || 0) * item.category.pricePerKg,
    0
  );

  const handleNext = () => {
    if (step === 1) {
      if (selectedList.length === 0) {
        toast.error("Please select at least one waste category.");
        return;
      }
    }
    if (step === 2) {
      for (const item of selectedList) {
        const w = Number(item.estimatedWeightKg);
        if (!w || w <= 0) {
          toast.error(`Enter a valid positive estimated weight for ${item.category.name}.`);
          return;
        }
      }
    }
    if (step === 3) {
      if (!pickupAddress.trim() || pickupAddress.trim().length < 5) {
        toast.error("Please enter your full pickup address.");
        return;
      }
      if (!areaId) {
        toast.error("Please select an active service area.");
        return;
      }
      if (!preferredDate) {
        toast.error("Please select a preferred pickup date.");
        return;
      }
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        items: selectedList.map((item) => ({
          categoryId: item.category._id,
          estimatedWeightKg: Number(item.estimatedWeightKg),
          description: item.description.trim(),
          wasteImageUrl: item.wasteImageUrl.trim(),
        })),
        pickupAddress: pickupAddress.trim(),
        areaId,
        preferredDate,
        preferredTimeSlot,
        additionalInstructions: additionalInstructions.trim(),
      };

      const res = await apiRequest<{
        success: boolean;
        data: CollectionRequestItem;
      }>("/api/requests", {
        method: "POST",
        body: payload,
      });

      setCreatedRequest(res.data);
      setStep(5);
      toast.success("Waste collection request submitted!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit request.");
    } finally {
      setSubmitting(false);
    }
  };

  const todayIso = new Date().toISOString().split("T")[0];

  return (
    <DashboardShell
      allowedRole="CUSTOMER"
      navItems={CUSTOMER_NAV}
      title="Request Waste Pickup"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Stepper */}
        <div className="grid grid-cols-5 gap-2">
          {STEPS.map((s) => {
            const done = step > s.num;
            const current = step === s.num;
            return (
              <div
                key={s.num}
                className={cn(
                  "rounded-xl border p-2.5 sm:p-3 text-center transition-colors",
                  current
                    ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                    : done
                    ? "border-emerald-200 bg-white text-emerald-700"
                    : "border-slate-200 bg-white text-slate-400"
                )}
              >
                <div className="mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold bg-emerald-600 text-white">
                  {done ? <Check className="h-3.5 w-3.5" /> : s.num}
                </div>
                <p className="text-[11px] sm:text-xs font-medium truncate">{s.title}</p>
              </div>
            );
          })}
        </div>

        {loadingInit ? (
          <Skeleton className="h-96 w-full rounded-xl" />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>
                Step {step}: {STEPS[step - 1].title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* STEP 1 */}
              {step === 1 && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">
                    Select one or more active waste categories for this pickup.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categories.map((cat) => {
                      const active = Boolean(selectedItems[cat._id]);
                      return (
                        <button
                          key={cat._id}
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className={cn(
                            "text-left rounded-xl border p-4 transition-all cursor-pointer",
                            active
                              ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20"
                              : "border-slate-200 bg-white hover:border-emerald-300"
                          )}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="h-28 w-full rounded-lg object-cover mb-3"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-slate-900">
                              {cat.name}
                            </span>
                            {active && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs font-semibold text-emerald-700 mt-1">
                            {formatCurrency(cat.pricePerKg)} / kg
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
                    <strong>Note:</strong> Estimated weight is only for initial pricing and
                    planning. The actual collected weight will be weighed and recorded by our
                    Operator during pickup.
                  </div>

                  {selectedList.map((item) => (
                    <div
                      key={item.category._id}
                      className="rounded-xl border border-slate-200 p-4 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-emerald-600" />
                          <h4 className="font-semibold text-slate-900">
                            {item.category.name}
                          </h4>
                        </div>
                        <span className="text-xs font-semibold text-emerald-700">
                          {formatCurrency(item.category.pricePerKg)} / kg
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Estimated Weight (kg) *</Label>
                          <Input
                            type="number"
                            min="0.5"
                            step="0.5"
                            value={item.estimatedWeightKg}
                            onChange={(e) =>
                              updateItemField(
                                item.category._id,
                                "estimatedWeightKg",
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>Short Description (Optional)</Label>
                          <Input
                            placeholder="e.g., 2 bags of rinsed PET bottles"
                            value={item.description}
                            onChange={(e) =>
                              updateItemField(
                                item.category._id,
                                "description",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>

                      <div>
                        <Label>Waste Photo (Optional)</Label>
                        <ImageUploadField
                          value={item.wasteImageUrl}
                          onChange={(url) =>
                            updateItemField(item.category._id, "wasteImageUrl", url)
                          }
                          folder="ecocycle/waste-items"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="area">Service Area (Active Areas Only) *</Label>
                    <Select
                      id="area"
                      value={areaId}
                      onChange={(e) => setAreaId(e.target.value)}
                    >
                      <option value="">-- Select your collection area --</option>
                      {areas.map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.name}, {a.city}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="address">Full Pickup Address *</Label>
                    <Input
                      id="address"
                      placeholder="House #, Road #, Flat/Floor, Landmark"
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="date">Preferred Pickup Date *</Label>
                      <Input
                        id="date"
                        type="date"
                        min={todayIso}
                        max="2035-12-31"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="slot">Preferred Time Slot *</Label>
                      <Select
                        id="slot"
                        value={preferredTimeSlot}
                        onChange={(e) => setPreferredTimeSlot(e.target.value)}
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="instructions">Additional Instructions (Optional)</Label>
                    <Textarea
                      id="instructions"
                      placeholder="Gate code, call upon arrival, parking notes..."
                      value={additionalInstructions}
                      onChange={(e) => setAdditionalInstructions(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
                        <tr>
                          <th className="p-3">Category</th>
                          <th className="p-3">Est. Weight</th>
                          <th className="p-3">Unit Price</th>
                          <th className="p-3 text-right">Est. Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedList.map((item) => {
                          const w = Number(item.estimatedWeightKg) || 0;
                          return (
                            <tr key={item.category._id}>
                              <td className="p-3 font-medium text-slate-900">
                                {item.category.name}
                              </td>
                              <td className="p-3">{w} kg</td>
                              <td className="p-3">{formatCurrency(item.category.pricePerKg)}/kg</td>
                              <td className="p-3 text-right font-semibold">
                                {formatCurrency(w * item.category.pricePerKg)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-emerald-50/70 font-bold text-slate-900">
                        <tr>
                          <td className="p-3">Total Estimated</td>
                          <td className="p-3">{estimatedTotalWeight.toFixed(2)} kg</td>
                          <td className="p-3" />
                          <td className="p-3 text-right text-emerald-700">
                            {formatCurrency(estimatedTotalFee)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4 space-y-2 text-sm">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <MapPin className="h-4 w-4 text-emerald-600" />
                      Pickup Details
                    </div>
                    <p className="text-slate-600">
                      <strong>Address:</strong> {pickupAddress} ({selectedArea?.name},{" "}
                      {selectedArea?.city})
                    </p>
                    <p className="text-slate-600">
                      <strong>Preferred Date &amp; Time:</strong> {preferredDate} —{" "}
                      {preferredTimeSlot}
                    </p>
                    {additionalInstructions && (
                      <p className="text-slate-600">
                        <strong>Instructions:</strong> {additionalInstructions}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 5 */}
              {step === 5 && createdRequest && (
                <div className="py-6 text-center space-y-4">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <ClipboardCheck className="h-8 w-8" />
                  </span>
                  <h3 className="text-2xl font-bold text-slate-900">
                    Pickup Request Submitted!
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Your request{" "}
                    <span className="font-bold text-emerald-700">
                      {createdRequest.requestNumber}
                    </span>{" "}
                    has been received and is now awaiting Admin review and operator assignment.
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <Link href={`/dashboard/requests/${createdRequest._id}`}>
                      <Button>View Request Details</Button>
                    </Link>
                    <Link href="/dashboard/requests">
                      <Button variant="outline">Go to My Requests</Button>
                    </Link>
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              {step < 5 && (
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={step === 1 || submitting}
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>

                  {step < 4 ? (
                    <Button type="button" onClick={handleNext}>
                      Next Step
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button type="button" loading={submitting} onClick={handleSubmit}>
                      Submit Collection Request
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
