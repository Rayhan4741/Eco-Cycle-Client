import type { Metadata } from "next";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import { EcoAssistantWidget } from "@/components/ai/EcoAssistantWidget";
import "./globals.css";

export const metadata: Metadata = {
  title: "EcoCycle — Smart Waste Collection & Recycling Platform",
  description:
    "Schedule doorstep waste pickups, track verified recycling impact, and build cleaner cities with EcoCycle.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-slate-50 text-slate-900">
        <AuthProvider>
          {children}
          <EcoAssistantWidget />
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
