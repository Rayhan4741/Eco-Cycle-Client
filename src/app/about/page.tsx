import Link from "next/link";
import { Leaf, Target, Recycle, Globe2, Users, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        <section className="bg-emerald-950 text-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-900/80 border border-emerald-700 px-3.5 py-1 text-xs font-medium text-emerald-300">
              <Leaf className="h-3.5 w-3.5" />
              About EcoCycle
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
              Reimagining Urban Waste Management Through Transparency
            </h1>
            <p className="text-emerald-100/85 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
              EcoCycle connects households, commercial spaces, trained collection operators,
              and local recycling facilities on one accountable digital platform.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="p-7 space-y-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Target className="h-5 w-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-900">Our Purpose &amp; Mission</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Urban landfills are overflowing while valuable recyclable resources—plastic,
                paper, glass, metal, and electronics—are discarded mixed with general trash.
                Our mission is to make doorstep waste segregation, scheduled collection, and
                verified recycling effortless for every household and business.
              </p>
            </Card>

            <Card className="p-7 space-y-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Recycle className="h-5 w-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-900">Waste Management Goals</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                We aim to divert recyclable materials from municipal dumpsites by tracking
                every kilogram from pickup to sorting. Every collection request records
                estimated weight, actual weighed weight, and exact recyclable vs. non-recyclable
                recovery outcomes.
              </p>
            </Card>

            <Card className="p-7 space-y-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Globe2 className="h-5 w-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-900">Environmental Benefits</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Structured recycling lowers greenhouse gas emissions, reduces soil and water
                pollution from plastics and e-waste, conserves raw natural resources, and
                supports local circular-economy recovery centers.
              </p>
            </Card>

            <Card className="p-7 space-y-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Users className="h-5 w-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-900">Three-Role Accountability</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Customers request and track pickups, Admins oversee pricing, areas, and
                approvals, and Operators execute verified collections and sorting—ensuring
                transparent pricing, fair service, and auditable environmental impact.
              </p>
            </Card>
          </div>

          <div className="mt-14 text-center">
            <Link href="/services">
              <Button size="lg">
                Explore Collection Services
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
