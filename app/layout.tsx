import "./globals.css";
import type { Metadata, Viewport } from "next";
import { EVENT_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: EVENT_NAME,
  description: "Your Secret Santa draw is waiting. Open it when you're alone!",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#12261e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
