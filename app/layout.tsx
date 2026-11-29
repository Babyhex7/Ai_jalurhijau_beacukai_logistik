import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import { LangProvider } from "@/lib/i18n";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono-code",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JalurHijau — Pre-Submission Import Document Audit",
  description:
    "AI-powered pre-submission document assurance for Indonesian importers and PPJK teams. Periksa Sebelum Dikirim. Cegah Sebelum Terlambat.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${jakarta.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full bg-[#F5F8F6] text-[#13221D] antialiased">
        <LangProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#F5F8F6]" />}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </LangProvider>
      </body>
    </html>
  );
}
