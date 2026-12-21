import Link from "next/link";
import { FileQuestion, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <Card className="max-w-md w-full p-8 text-center space-y-4">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <FileQuestion className="h-7 w-7" />
        </span>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">Error 404</p>
        <h1 className="text-2xl font-bold text-slate-900">Page Not Found</h1>
        <p className="text-sm text-slate-600">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="pt-2">
          <Link href="/">
            <Button>
              <Home className="h-4 w-4" />
              Return to Home
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
