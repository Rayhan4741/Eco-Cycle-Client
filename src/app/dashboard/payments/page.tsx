"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CUSTOMER_NAV } from "@/components/layout/CustomerNav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PaymentStatusBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { PaginationMeta, PaymentTransactionItem } from "@/types";

function PaymentsContent() {
  const searchParams = useSearchParams();
  const statusBanner = searchParams.get("status");
  const tranIdBanner = searchParams.get("tran_id");

  const [transactions, setTransactions] = useState<PaymentTransactionItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PaymentTransactionItem | null>(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        success: boolean;
        data: PaymentTransactionItem[];
        pagination: PaginationMeta;
      }>(`/api/payments?page=${page}&limit=12`);
      setTransactions(res.data || []);
      setPagination(res.pagination);
    } catch {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  return (
    <DashboardShell
      allowedRole="CUSTOMER"
      navItems={CUSTOMER_NAV}
      title="Payment History"
    >
      <div className="space-y-5">
        {statusBanner === "success" && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <strong>Payment Verified Successfully!</strong> Transaction{" "}
              <span className="font-mono">{tranIdBanner}</span> has been confirmed.
            </div>
          </div>
        )}
        {statusBanner === "failed" && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <XCircle className="h-5 w-5 text-red-600 shrink-0" />
            <div>
              <strong>Payment Failed.</strong> Your transaction could not be completed. You
              may retry payment from your collection request details page.
            </div>
          </div>
        )}
        {statusBanner === "cancelled" && (
          <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <strong>Payment Cancelled.</strong> You can retry payment anytime from your
              request details page.
            </div>
          </div>
        )}

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <TableSkeleton rows={5} />
            ) : transactions.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No payment records found yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="p-4">Request #</th>
                      <th className="p-4">Transaction ID</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Method</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((tx) => (
                      <tr key={tx._id} className="hover:bg-slate-50/70">
                        <td className="p-4 font-semibold text-slate-900">
                          {tx.requestNumber}
                        </td>
                        <td className="p-4 font-mono text-xs text-slate-600">
                          {tx.transactionId}
                        </td>
                        <td className="p-4 font-semibold text-slate-900">
                          {formatCurrency(tx.amount)}
                        </td>
                        <td className="p-4 text-slate-600">
                          {tx.cardType || tx.paymentMethod || tx.gateway}
                        </td>
                        <td className="p-4 text-slate-600">
                          {formatDateTime(tx.paidAt || tx.createdAt)}
                        </td>
                        <td className="p-4">
                          <PaymentStatusBadge status={tx.status} />
                        </td>
                        <td className="p-4 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelected(tx)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View Details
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
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Transaction Details"
      >
        {selected && (
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <dt className="text-slate-500">Transaction ID</dt>
              <dd className="font-mono font-semibold text-slate-900">{selected.transactionId}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <dt className="text-slate-500">Request Number</dt>
              <dd className="font-semibold text-slate-900">{selected.requestNumber}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <dt className="text-slate-500">Amount</dt>
              <dd className="font-bold text-emerald-700">{formatCurrency(selected.amount)}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <dt className="text-slate-500">Gateway / Method</dt>
              <dd className="text-slate-800">{selected.cardType || selected.paymentMethod || selected.gateway}</dd>
            </div>
            {selected.bankTranId && (
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-500">Bank Reference</dt>
                <dd className="font-mono text-xs text-slate-700">{selected.bankTranId}</dd>
              </div>
            )}
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <dt className="text-slate-500">Status</dt>
              <dd><PaymentStatusBadge status={selected.status} /></dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-slate-500">Timestamp</dt>
              <dd className="text-slate-700">{formatDateTime(selected.paidAt || selected.createdAt)}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </DashboardShell>
  );
}

export default function CustomerPaymentsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <PaymentsContent />
    </Suspense>
  );
}
