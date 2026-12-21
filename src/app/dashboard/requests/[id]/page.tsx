"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  CreditCard,
  XCircle,
  CheckCircle2,
  Truck,
  Recycle,
  MapPin,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CUSTOMER_NAV } from "@/components/layout/CustomerNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  RequestStatusBadge,
  PaymentStatusBadge,
  ProcessingStatusBadge,
} from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import type { CollectionRequestItem } from "@/types";

const CANCELLABLE = ["REQUESTED", "APPROVED", "SCHEDULED"];

export default function CustomerRequestDetailPage() {
  const params = useParams();
  const id = String(params?.id || "");
  const [reqData, setReqData] = useState<CollectionRequestItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  const loadRequest = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ success: boolean; data: CollectionRequestItem }>(
        `/api/requests/${id}`
      );
      setReqData(res.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load request.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) loadRequest();
  }, [id, loadRequest]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await apiRequest(`/api/requests/${id}/cancel`, {
        method: "PATCH",
        body: { cancellationReason: "Cancelled by customer" },
      });
      toast.success("Collection request cancelled.");
      setCancelOpen(false);
      loadRequest();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to cancel request.");
    } finally {
      setCancelling(false);
    }
  };

  const handlePayNow = async () => {
    setPaying(true);
    try {
      const res = await apiRequest<{
        success: boolean;
        data: { gatewayPageURL: string; transactionId: string };
      }>("/api/payments/initiate", {
        method: "POST",
        body: { requestId: id },
      });
      window.location.href = res.data.gatewayPageURL;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to start payment session.");
      setPaying(false);
    }
  };

  return (
    <DashboardShell
      allowedRole="CUSTOMER"
      navItems={CUSTOMER_NAV}
      title="Request Details"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard/requests"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Requests
          </Link>

          {reqData && (
            <div className="flex items-center gap-2.5">
              {reqData.status === "AWAITING_PAYMENT" &&
                reqData.paymentStatus !== "PAID" && (
                  <Button loading={paying} onClick={handlePayNow}>
                    <CreditCard className="h-4 w-4" />
                    Pay Now ({formatCurrency(reqData.finalFee)})
                  </Button>
                )}

              {CANCELLABLE.includes(reqData.status) && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setCancelOpen(true)}
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Request
                </Button>
              )}
            </div>
          )}
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : !reqData ? (
          <Card className="p-10 text-center text-slate-500">Request not found.</Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left / Main Details */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-lg">{reqData.requestNumber}</CardTitle>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Created on {formatDateTime(reqData.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <RequestStatusBadge status={reqData.status} />
                    <PaymentStatusBadge status={reqData.paymentStatus} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  {reqData.rejectionReason && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <strong>Rejection Reason:</strong> {reqData.rejectionReason}
                    </div>
                  )}

                  {/* Waste Items Table */}
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
                        <tr>
                          <th className="p-3">Category</th>
                          <th className="p-3">Unit Price</th>
                          <th className="p-3">Est. Weight</th>
                          <th className="p-3">Actual Weight</th>
                          <th className="p-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {reqData.items.map((item, idx) => {
                          const weight = item.actualWeightKg ?? item.estimatedWeightKg;
                          return (
                            <tr key={idx}>
                              <td className="p-3 font-medium text-slate-900">
                                {item.categoryName}
                                {item.description && (
                                  <p className="text-xs text-slate-500 font-normal">
                                    {item.description}
                                  </p>
                                )}
                              </td>
                              <td className="p-3">{formatCurrency(item.unitPricePerKg)}/kg</td>
                              <td className="p-3">{item.estimatedWeightKg} kg</td>
                              <td className="p-3 font-medium">
                                {item.actualWeightKg ? `${item.actualWeightKg} kg` : "—"}
                              </td>
                              <td className="p-3 text-right font-semibold">
                                {formatCurrency(weight * item.unitPricePerKg)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Fee Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl bg-slate-50 p-4 border border-slate-200">
                      <p className="text-xs font-medium text-slate-500">Estimated Collection Fee</p>
                      <p className="text-xl font-bold text-slate-900 mt-1">
                        {formatCurrency(reqData.estimatedFee)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Est. Total Weight: {reqData.estimatedWeightTotalKg} kg
                      </p>
                    </div>
                    <div className="rounded-xl bg-emerald-50/70 p-4 border border-emerald-200">
                      <p className="text-xs font-medium text-emerald-700">Final Verified Fee</p>
                      <p className="text-xl font-bold text-emerald-900 mt-1">
                        {reqData.finalFee !== undefined
                          ? formatCurrency(reqData.finalFee)
                          : "Pending Weighing"}
                      </p>
                      <p className="text-xs text-emerald-700 mt-0.5">
                        Actual Weight:{" "}
                        {reqData.actualWeightTotalKg ? `${reqData.actualWeightTotalKg} kg` : "—"}
                      </p>
                    </div>
                  </div>

                  {/* Pickup & Operator Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
                      <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-emerald-600" />
                        Pickup Location &amp; Schedule
                      </p>
                      <p className="text-slate-600">{reqData.pickupAddress}</p>
                      <p className="text-slate-600">
                        {reqData.areaName}, {reqData.city}
                      </p>
                      <p className="text-slate-600">
                        <strong>Preferred:</strong> {formatDate(reqData.preferredDate)} (
                        {reqData.preferredTimeSlot})
                      </p>
                      {reqData.confirmedPickupDate && (
                        <p className="text-emerald-700 font-medium">
                          <strong>Confirmed Pickup:</strong>{" "}
                          {formatDate(reqData.confirmedPickupDate)} ({reqData.confirmedTimeSlot})
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
                      <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <Truck className="h-4 w-4 text-emerald-600" />
                        Assigned Operator
                      </p>
                      {reqData.operatorSnapshot?.name ? (
                        <>
                          <p className="text-slate-800 font-medium">
                            {reqData.operatorSnapshot.name}
                          </p>
                          <p className="text-slate-600">{reqData.operatorSnapshot.email}</p>
                          {reqData.operatorSnapshot.phone && (
                            <p className="text-slate-600">{reqData.operatorSnapshot.phone}</p>
                          )}
                        </>
                      ) : (
                        <p className="text-slate-500">Not assigned yet.</p>
                      )}
                      {reqData.collectionNotes && (
                        <p className="text-xs text-slate-600 pt-1">
                          <strong>Collection Notes:</strong> {reqData.collectionNotes}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recycling Summary */}
              {reqData.recyclingRecords && reqData.recyclingRecords.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Recycle className="h-5 w-5 text-emerald-600" />
                      Recycling Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
                          <tr>
                            <th className="p-3">Category</th>
                            <th className="p-3">Actual</th>
                            <th className="p-3">Recyclable</th>
                            <th className="p-3">Non-Recyclable</th>
                            <th className="p-3">Center</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {reqData.recyclingRecords.map((rec) => (
                            <tr key={rec._id}>
                              <td className="p-3 font-medium">{rec.categoryName}</td>
                              <td className="p-3">{rec.actualWeightKg} kg</td>
                              <td className="p-3 text-emerald-700 font-semibold">
                                {rec.recyclableWeightKg} kg
                              </td>
                              <td className="p-3 text-slate-600">
                                {rec.nonRecyclableWeightKg} kg
                              </td>
                              <td className="p-3 text-slate-600">
                                {rec.recyclingCenterName || "—"}
                              </td>
                              <td className="p-3">
                                <ProcessingStatusBadge status={rec.processingStatus} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right: Status Timeline */}
            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Status Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="relative border-l border-emerald-200 ml-3 space-y-5">
                  {reqData.statusHistory.map((h, i) => (
                    <li key={i} className="ml-5">
                      <span className="absolute -left-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <CheckCircle2 className="h-3 w-3" />
                      </span>
                      <p className="text-xs font-bold text-slate-900">
                        {h.status.replace(/_/g, " ")}
                      </p>
                      {h.note && <p className="text-xs text-slate-600 mt-0.5">{h.note}</p>}
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {formatDateTime(h.changedAt)}
                      </p>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        title="Cancel Collection Request"
        message="Are you sure you want to cancel this waste collection request? This action cannot be undone."
        confirmLabel="Yes, Cancel Request"
        destructive
        loading={cancelling}
      />
    </DashboardShell>
  );
}
