import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Verifix Gifts",
  description: "HR gift request management for Verifix"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
