import "./globals.css";
import type { ReactNode } from "react";
import { AppShell } from "../components/app-shell";

export const metadata = {
  title: "CareMap · Find healthcare you can trust",
  description:
    "AI-grounded discovery of Indian healthcare facilities with transparent trust scores, contradiction checks, and clear evidence.",
};

export const viewport = {
  themeColor: "#05070d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
