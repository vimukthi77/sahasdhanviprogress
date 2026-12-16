import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "Sahasdhanvi 350 MW CCPP · Progress Monitor",
  description:
    "Industrial Project Management System for Power Plant Physical Construction (71 Items) and Engineering Document Master Deliverables",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="text-ink min-h-screen">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
