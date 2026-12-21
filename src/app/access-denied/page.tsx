"use client";

import Link from "next/link";
import { ShieldAlert, LayoutDashboard, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath } from "@/lib/utils";

export default function AccessDeniedPage() {
  const { user } = useAuth();
  const dash = getDashboardPath(user?.role);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <Card className="max-w-md w-full p-8 text-center space-y-4">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </span>
        <p className="text-xs font-bold uppercase tracking-widest text-red-600">403 Forbidden</p>
        <h1 className="text-2xl font-bold text-slate-900">Access Denied</h1>
        <p className="text-sm text-slate-600">
          Your account role does not have permission to access this portal.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          {user && (
            <Link href={dash}>
              <Button>
                <LayoutDashboard className="h-4 w-4" />
                My Dashboard
              </Button>
            </Link>
          )}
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
