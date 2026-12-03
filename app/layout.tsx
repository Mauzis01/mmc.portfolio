import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { APPLY_SAVED_THEME_SCRIPT, DEFAULT_CHOICE, themeVariables } from "@/components/theme/palettes";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "Musa Chughtai · Product Engineer",
  description:
    "Product engineer who imagines and ships: multi-channel outreach at 100M a month, a newsletter product for 900+ organizations, LinkedIn automation and AI recruiting search.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The saved-theme script rewrites the style attribute before hydration, so React must not complain about it.
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable}`}
      style={themeVariables(DEFAULT_CHOICE) as React.CSSProperties}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: APPLY_SAVED_THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
