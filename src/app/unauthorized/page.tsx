import Link from "next/link";
import { Lock, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <Card className="max-w-md w-full p-8 text-center space-y-4">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <Lock className="h-7 w-7" />
        </span>
        <p className="text-xs font-bold uppercase tracking-widest text-amber-600">401 Unauthorized</p>
        <h1 className="text-2xl font-bold text-slate-900">Authentication Required</h1>
        <p className="text-sm text-slate-600">
          You must sign in to your EcoCycle account to access this page.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link href="/login">
            <Button>
              <LogIn className="h-4 w-4" />
              Sign In
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
