import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WWN — Fitness Business Platform",
  description:
    "Multi-tenant SaaS for trainers, gyms, and studios. Isolated workspaces for every fitness business.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
