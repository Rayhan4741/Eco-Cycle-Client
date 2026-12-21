import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/ui/card";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <Card className="p-8 space-y-5">
          <h1 className="text-3xl font-bold text-slate-900">Terms &amp; Conditions</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            By using the EcoCycle Smart Waste Collection &amp; Recycling Platform, you agree
            to provide accurate pickup addresses, prepare only accepted waste categories, and
            settle final weight-based collection fees once actual weights are verified by our
            assigned operator.
          </p>
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">Cancellations &amp; Pricing</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Customers may cancel requests while in REQUESTED, APPROVED, or SCHEDULED status.
              Once collection has started, cancellations are disabled and final fees are
              calculated strictly from recorded actual weights and locked unit prices.
            </p>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
