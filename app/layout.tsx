import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Chakra_Petch,
  DM_Sans,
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
import SmoothScroll from "@/components/SmoothScroll";
import { APPLY_SAVED_THEME_SCRIPT, DEFAULT_CHOICE, themeVariables } from "@/components/theme/palettes";
import "./globals.css";

// The default pair (DEFAULT_CHOICE: Sora + DM Sans with IBM Plex Mono) is preloaded. The others only declare their font-face, so the browser
// downloads their files when the picker switches to them and not before.
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", preload: false });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", preload: false });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", preload: false });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-space-mono", preload: false });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded", preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", preload: false });
const chakraPetch = Chakra_Petch({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-chakra", preload: false });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", preload: false });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", preload: false });

const FONT_VARIABLE_CLASSES = [bricolage, plexMono, spaceGrotesk, jetbrainsMono, sora, dmSans, spaceMono, unbounded, inter, chakraPetch, geist, geistMono]
  .map((font) => font.variable)
  .join(" ");

const DESCRIPTION =
  "Musa Chughtai the techie that your business always needed. You want to reimagine your brand, automate your sales outreach, want to deal with your business from one screen; have analytics, have control or in short have 'process', he is the guy who will take your action for you";

// Icons and the social preview image come from app/icon.png, app/apple-icon.png and app/opengraph-image.jpg.
// On Vercel, Next fills in the site's own URL for them.
export const metadata: Metadata = {
  title: "Musa Chughtai · Sales Automation Guru",
  description: DESCRIPTION,
  authors: [{ name: "Musa Chughtai" }],
  keywords: ["Musa Chughtai", "product engineer", "full-stack engineer", "graph8", "Sequencer", "sales engagement", "AI", "Sales automation"],
  openGraph: {
    type: "profile",
    title: "Musa Chughtai · Sales Automation Guru",
    description: DESCRIPTION,
    siteName: "Musa Chughtai",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: "Musa Chughtai · Sales Automation Guru", description: DESCRIPTION },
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
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
