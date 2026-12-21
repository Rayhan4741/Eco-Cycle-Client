import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/ui/card";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <Card className="p-8 space-y-5">
          <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            EcoCycle respects your privacy. We collect only the information required to
            manage your account, schedule waste pickups, process payments securely through
            SSLCommerz, and provide recycling impact reports.
          </p>
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">Data Usage &amp; Security</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Passwords are securely hashed via Better Auth, API access is verified with
              signed JWT tokens, and payment credentials are never stored on EcoCycle servers.
            </p>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
