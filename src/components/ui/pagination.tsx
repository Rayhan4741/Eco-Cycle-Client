"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";
import type { PaginationMeta } from "@/types";

export function Pagination({
  pagination,
  onPageChange,
}: {
  pagination?: PaginationMeta;
  onPageChange: (page: number) => void;
}) {
  if (!pagination || pagination.totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
      <p className="text-xs text-slate-500">
        Page <span className="font-medium text-slate-800">{pagination.page}</span> of{" "}
        <span className="font-medium text-slate-800">{pagination.totalPages}</span> ({pagination.total} total)
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onPageChange(pagination.page + 1)}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
