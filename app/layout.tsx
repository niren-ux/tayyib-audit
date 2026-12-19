import type { Metadata } from "next";
import { AuditProvider } from "../lib/state/AuditProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "TayyibAudit",
  description: "JAKIM MS 1500:2019 & MHMS 2020 AI Pre-Audit Engine",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 font-sans text-slate-900 antialiased">
        <AuditProvider>{children}</AuditProvider>
      </body>
    </html>
  );
}
