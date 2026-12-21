"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <Card className="max-w-md w-full p-8 text-center space-y-4">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <p className="text-xs font-bold uppercase tracking-widest text-red-600">Error 500</p>
        <h1 className="text-2xl font-bold text-slate-900">Something Went Wrong</h1>
        <p className="text-sm text-slate-600">
          {error?.message || "An unexpected server or rendering error occurred. Please try again."}
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Button onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            Try Again
          </Button>
          <Link href="/">
            <Button variant="outline">
              <Home className="h-4 w-4" />
              Home
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
