import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Chakra_Petch,
  Geist,
  Geist_Mono,
  IBM_Plex_Mono,
  Inter,
  JetBrains_Mono,
  Sora,
  Space_Grotesk,
  Space_Mono,
  Unbounded,
} from "next/font/google";
import { APPLY_SAVED_THEME_SCRIPT, DEFAULT_CHOICE, themeVariables } from "@/components/theme/palettes";
import "./globals.css";

// The default pair (FONT_PAIRS[0]) is preloaded. The others only declare their font-face, so the browser
// downloads their files when the picker switches to them and not before.
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", preload: false });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", preload: false });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", preload: false });
const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-space-mono", preload: false });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded", preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", preload: false });
const chakraPetch = Chakra_Petch({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-chakra", preload: false });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", preload: false });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", preload: false });

const FONT_VARIABLE_CLASSES = [bricolage, plexMono, spaceGrotesk, jetbrainsMono, sora, spaceMono, unbounded, inter, chakraPetch, geist, geistMono]
  .map((font) => font.variable)
  .join(" ");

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
      className={FONT_VARIABLE_CLASSES}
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
