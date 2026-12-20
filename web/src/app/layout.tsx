import type { Metadata } from "next";
import { Toaster } from "sonner";

import "./globals.css";

export const metadata: Metadata = {
  title: "KrishiHaat — Farm-to-Home Harvest Pre-Orders",
  description:
    "KrishiHaat lets verified Bangladeshi farmer groups sell upcoming harvests directly to buyers. Pre-order fresh mangoes, lychees, rice, honey, fish and more by the kilogram.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
