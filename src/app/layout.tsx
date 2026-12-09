import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const font = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
export const metadata: Metadata = {
  title: { default: "Safari — Book matatu seats across SACCOs", template: "%s · Safari" },
  description: "Compare SACCOs, pick your exact seat and pay with M-Pesa.",
  verification: { google: "OTstAuAuqRP9wsZQ0mKtEFDAZ-_WpjfVIjBcFb7DQZE" },
};
export const viewport: Viewport = { themeColor: "#0B2545", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
