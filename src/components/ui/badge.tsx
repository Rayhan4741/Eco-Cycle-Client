import * as React from "react";
import { cn } from "@/lib/utils";
import type { PaymentStatus, ProcessingStatus, RequestStatus } from "@/types";

export function Badge({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border",
        className
      )}
    >
      {children}
    </span>
  );
}

const REQUEST_STATUS_STYLES: Record<RequestStatus, string> = {
  REQUESTED: "bg-amber-50 text-amber-800 border-amber-200",
  APPROVED: "bg-blue-50 text-blue-800 border-blue-200",
  SCHEDULED: "bg-indigo-50 text-indigo-800 border-indigo-200",
  COLLECTED: "bg-cyan-50 text-cyan-800 border-cyan-200",
  AWAITING_PAYMENT: "bg-orange-50 text-orange-800 border-orange-200",
  PAID: "bg-teal-50 text-teal-800 border-teal-200",
  COMPLETED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  REJECTED: "bg-red-50 text-red-800 border-red-200",
  CANCELLED: "bg-slate-100 text-slate-700 border-slate-200",
};

const PAYMENT_STATUS_STYLES: Record<PaymentStatus | "CANCELLED", string> = {
  UNPAID: "bg-slate-100 text-slate-700 border-slate-200",
  PENDING: "bg-amber-50 text-amber-800 border-amber-200",
  PAID: "bg-emerald-50 text-emerald-800 border-emerald-200",
  FAILED: "bg-red-50 text-red-800 border-red-200",
  CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
};

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return (
    <Badge className={REQUEST_STATUS_STYLES[status] || "bg-slate-100 text-slate-700 border-slate-200"}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus | "CANCELLED" }) {
  return (
    <Badge className={PAYMENT_STATUS_STYLES[status] || "bg-slate-100 text-slate-700 border-slate-200"}>
      {status}
    </Badge>
  );
}

export function ProcessingStatusBadge({ status }: { status: ProcessingStatus }) {
  return (
    <Badge
      className={
        status === "PROCESSED"
          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
          : "bg-amber-50 text-amber-800 border-amber-200"
      }
    >
      {status}
    </Badge>
  );
}
