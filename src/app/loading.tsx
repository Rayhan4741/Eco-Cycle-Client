import { Leaf } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white animate-pulse">
        <Leaf className="h-6 w-6" />
      </span>
      <p className="text-sm font-medium text-slate-500">Loading EcoCycle...</p>
    </div>
  );
}
