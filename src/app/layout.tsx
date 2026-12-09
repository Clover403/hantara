import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/layout/AppShell";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hantara – Pasar Tani Digital",
  description:
    "Platform yang menghubungkan petani lokal dengan pembeli secara langsung. Beli hasil tani segar, negosiasi langsung dengan petani.",
  keywords: ["pertanian", "pasar tani", "sayuran segar", "petani lokal", "beli tani"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.className} antialiased`}>
        <AppShell>{children}</AppShell>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#fff",
              color: "#1a2e1a",
              border: "1px solid #dceedc",
              borderRadius: "10px",
              fontSize: "14px",
            },
            success: {
              iconTheme: { primary: "#2d8a2d", secondary: "#fff" },
            },
          }}
        />
      </body>
    </html>
  );
}

