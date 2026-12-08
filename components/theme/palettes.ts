// Plug-and-play palettes. Add one here and it shows up in the picker; nothing else changes.
export type Palette = {
  id: string;
  name: string;
  mode: "dark" | "light";
  base: { bg: string; surface: string; surface2: string; line: string; lineStrong: string; text: string; muted: string };
  /** Accent colours. Primary and secondary are picked from these; the rest colour the outreach channels. */
  swatches: string[];
  defaultPrimary: number;
  defaultSecondary: number;
  /** A coloured page behind the cards, with the text and accent that read on it. Without it the page uses the card colours. */
  desk?: { bg: string; text: string; muted: string; line: string; lineStrong: string; accent: string; success: string; error: string };
  /** Good and bad reply colours on the cards. Without it the mode's defaults apply. */
  status?: { success: string; warning: string; error: string };
};

/** display, body and mono name the CSS variables next/font defines in app/layout.tsx. */
export type FontPair = { id: string; name: string; display: string; body: string; mono: string };

export const FONT_PAIRS: FontPair[] = [
  { id: "bricolage", name: "Bricolage Grotesque · IBM Plex Mono", display: "--font-bricolage", body: "--font-bricolage", mono: "--font-plex-mono" },
  { id: "space-grotesk", name: "Space Grotesk · JetBrains Mono", display: "--font-space-grotesk", body: "--font-space-grotesk", mono: "--font-jetbrains-mono" },
  { id: "sora", name: "Sora · Space Mono", display: "--font-sora", body: "--font-sora", mono: "--font-space-mono" },
  { id: "unbounded", name: "Unbounded + Inter · JetBrains Mono", display: "--font-unbounded", body: "--font-inter", mono: "--font-jetbrains-mono" },
  { id: "chakra", name: "Chakra Petch · IBM Plex Mono", display: "--font-chakra", body: "--font-chakra", mono: "--font-plex-mono" },
  { id: "geist", name: "Geist · Geist Mono", display: "--font-geist", body: "--font-geist", mono: "--font-geist-mono" },
  { id: "sora-dm-sans", name: "Sora + DM Sans · IBM Plex Mono", display: "--font-sora", body: "--font-dm-sans", mono: "--font-plex-mono" },
];

/** backgroundShade runs from -60 (page much darker) to 60 (much lighter); 0 is the palette as designed. */
export type ThemeChoice = { paletteId: string; primary: number; secondary: number; fontPairId: string; backgroundShade: number };

export const BACKGROUND_SHADE_LIMIT = 60;

const INK = { bg: "#0d0c0a", surface: "#181613", surface2: "#22201c", line: "#35312b", lineStrong: "#4d483f", text: "#f6f1e7", muted: "#aba393" };
const PAPER = { bg: "#ece6d8", surface: "#fbf7ee", surface2: "#f1ecdf", line: "#d9d2c1", lineStrong: "#bfb7a3", text: "#1a1712", muted: "#5b5548" };
const ON_INK = { success: "#5fe08a", warning: "#ffc24a", error: "#ff8577" };
const ON_PAPER = { success: "#1a6b35", warning: "#8a5a00", error: "#b8321f" };

export const PALETTES: Palette[] = [
  {
    // Olive Garden's desk dragged dark, with Midnight Mint's accents. Cards are olive-ink: mint only glows on a dark card.
    id: "olive-mint",
    name: "Olive Mint",
    mode: "dark",
    desk: { bg: "#3a4424", text: "#f6f3df", muted: "#ced1b3", line: "#f6f3df2e", lineStrong: "#f6f3dfb3", accent: "#45e3c8", success: "#b6f07a", error: "#ffc2b8" },
    base: { bg: "#141809", surface: "#1b2011", surface2: "#242a17", line: "#353d22", lineStrong: "#4d5733", text: "#f1f0dc", muted: "#a9ad8e" },
    swatches: ["#45e3c8", "#4da3ff", "#a78bfa", "#ff8fb1", "#f3b94c"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "safety-orange",
    name: "Safety Orange",
    mode: "dark",
    desk: { bg: "#ff5f1f", text: "#160d06", muted: "#3b1705", line: "#160d0633", lineStrong: "#160d06b3", accent: "#160d06", success: "#05250d", error: "#4a0410" },
    base: INK,
    status: ON_INK,
    swatches: ["#ff6a2b", "#c8f04a", "#6fd3ff", "#ffd23f"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "acid-lime",
    name: "Acid Lime",
    mode: "dark",
    desk: { bg: "#c6f432", text: "#121a05", muted: "#35420f", line: "#121a0533", lineStrong: "#121a05b3", accent: "#121a05", success: "#14521f", error: "#8f1420" },
    base: { bg: "#0b0e07", surface: "#151a0f", surface2: "#1e2416", line: "#2f3723", lineStrong: "#454f34", text: "#f2f6e6", muted: "#a5ad94" },
    status: ON_INK,
    swatches: ["#c6f432", "#ff7ad9", "#6fd3ff", "#ffb84a"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "signal-yellow",
    name: "Signal Yellow",
    mode: "dark",
    desk: { bg: "#ffd60a", text: "#17140a", muted: "#473c05", line: "#17140a33", lineStrong: "#17140ab3", accent: "#17140a", success: "#14521f", error: "#8f1420" },
    base: INK,
    status: ON_INK,
    swatches: ["#ffd60a", "#ff6b4a", "#7cc4ff", "#b8a1ff"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "cobalt",
    name: "Cobalt + Paper",
    mode: "light",
    desk: { bg: "#1f44ff", text: "#ffffff", muted: "#dbe1ff", line: "#ffffff40", lineStrong: "#ffffffb3", accent: "#ffe14a", success: "#9dffb0", error: "#ffd0c9" },
    base: PAPER,
    status: ON_PAPER,
    swatches: ["#1f44ff", "#d6401a", "#0f7a55", "#7a35e0"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "forest-lime",
    name: "Forest + Lime",
    mode: "dark",
    desk: { bg: "#0f5c3a", text: "#f1f7e4", muted: "#c5d9c2", line: "#f1f7e42e", lineStrong: "#f1f7e4b3", accent: "#c6f432", success: "#9dffb0", error: "#ffc2b8" },
    base: { bg: "#08110c", surface: "#0f1a14", surface2: "#17241c", line: "#26372c", lineStrong: "#3a5143", text: "#f1f7e4", muted: "#a3b3a4" },
    status: ON_INK,
    swatches: ["#c6f432", "#ffb84a", "#7fd6ff", "#ff8fb1"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "terracotta",
    name: "Terracotta + Paper",
    mode: "light",
    desk: { bg: "#dd6a45", text: "#1c0d07", muted: "#3d1608", line: "#1c0d0733", lineStrong: "#1c0d07b3", accent: "#1c0d07", success: "#05250d", error: "#4a0410" },
    base: PAPER,
    status: ON_PAPER,
    swatches: ["#b8432b", "#1f6f5c", "#2d4a8a", "#8a5a00"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "lilac",
    name: "Lilac",
    mode: "dark",
    desk: { bg: "#b9a5ff", text: "#150f2e", muted: "#35296b", line: "#150f2e33", lineStrong: "#150f2eb3", accent: "#150f2e", success: "#0f4a1c", error: "#7a0f1c" },
    base: { bg: "#0d0b1c", surface: "#161330", surface2: "#201c40", line: "#322c5c", lineStrong: "#49427d", text: "#f3f0ff", muted: "#aea7d1" },
    status: ON_INK,
    swatches: ["#b9a5ff", "#ffd23f", "#5fe0c0", "#ff8fb1"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "mint",
    name: "Mint",
    mode: "dark",
    desk: { bg: "#5fe3b3", text: "#06231a", muted: "#0f4534", line: "#06231a33", lineStrong: "#06231ab3", accent: "#06231a", success: "#0b4a1f", error: "#7a0f1c" },
    base: { bg: "#07120f", surface: "#0e1b17", surface2: "#162621", line: "#253b34", lineStrong: "#3a564d", text: "#eefaf5", muted: "#9fb5ad" },
    status: ON_INK,
    swatches: ["#5fe3b3", "#ffb84a", "#8fb4ff", "#ff8fb1"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "sky-blueprint",
    name: "Sky Blueprint",
    mode: "light",
    desk: { bg: "#4fb6ff", text: "#061a2e", muted: "#0f3557", line: "#061a2e33", lineStrong: "#061a2eb3", accent: "#061a2e", success: "#0b4a1f", error: "#7a0f1c" },
    base: PAPER,
    status: ON_PAPER,
    swatches: ["#0b5cad", "#d6401a", "#0f7a55", "#7a35e0"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "sunny-beach",
    name: "Sunny Beach Day",
    mode: "dark",
    base: { bg: "#1f3a45", surface: "#264653", surface2: "#2d5260", line: "#3a5f6d", lineStrong: "#4b7381", text: "#f5efe0", muted: "#b9c7c4" },
    swatches: ["#e9c46a", "#56c2b2", "#f4a261", "#ee7d62"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "golden-twilight",
    name: "Golden Twilight",
    mode: "dark",
    base: { bg: "#06142b", surface: "#0b1f3f", surface2: "#10284f", line: "#1c3763", lineStrong: "#2a4a7d", text: "#eef2fa", muted: "#9aabc8" },
    swatches: ["#f5c33b", "#6ea0ff", "#ff8f6b", "#7fd6a6"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "fiery-ocean",
    name: "Fiery Ocean",
    mode: "dark",
    base: { bg: "#102b40", surface: "#14334b", surface2: "#1a3d57", line: "#26506d", lineStrong: "#346283", text: "#f9eed9", muted: "#b5c1cc" },
    swatches: ["#ef5b52", "#7ea7cc", "#f2b45c", "#9fd3a0"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "purple-raindrops",
    name: "Purple Raindrops",
    mode: "dark",
    base: { bg: "#1a1340", surface: "#221a52", surface2: "#2a2160", line: "#3a2f78", lineStrong: "#4a3f8f", text: "#f3f0ff", muted: "#b4acd9" },
    swatches: ["#ff5ea8", "#72c4ee", "#8b93ff", "#f2b45c"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "neutral-harmony",
    name: "Neutral Harmony",
    mode: "light",
    base: { bg: "#f2f0e1", surface: "#fbf9ef", surface2: "#ebe8d6", line: "#dcd8c3", lineStrong: "#c9c4ab", text: "#2f2f48", muted: "#5d5d75" },
    swatches: ["#c4583e", "#4f7d63", "#3d3d5c", "#a8782a"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "olive-garden",
    name: "Olive Garden",
    mode: "light",
    base: { bg: "#f8f5e4", surface: "#fffdf2", surface2: "#efebd5", line: "#ddd8bd", lineStrong: "#c8c2a1", text: "#2c3a1e", muted: "#5c6448" },
    swatches: ["#a8612b", "#5f6a35", "#3f5a7a", "#b8862f"],
    defaultPrimary: 0,
    defaultSecondary: 1,
  },
  {
    id: "midnight-mint",
    name: "Midnight Mint",
    mode: "dark",
    base: { bg: "#0b0c0e", surface: "#121316", surface2: "#181a1e", line: "#24262b", lineStrong: "#33363d", text: "#edeef0", muted: "#8b8f98" },
    swatches: ["#45e3c8", "#4da3ff", "#a78bfa", "#ff8fb1", "#f3b94c"],
    defaultPrimary: 0,
    defaultSecondary: 2,
  },
];

// Musa's final pick (Dec 2026): Olive Mint, mint primary, violet secondary, Unbounded + Inter, background 15% lighter.
// The other palettes and font pairs stay for the hidden picker (SHOW_THEME_PICKER in app/content.ts).
export const DEFAULT_CHOICE: ThemeChoice = {
  paletteId: "olive-mint",
  primary: 0,
  secondary: 2,
  fontPairId: "sora-dm-sans",
  backgroundShade: 15,
};

const STATUS_COLOURS = {
  dark: { success: "#9dda4f", warning: "#f3b94c", error: "#ff978f" },
  light: { success: "#3f8a2c", warning: "#a86f12", error: "#b8432f" },
};

export function findPalette(paletteId: string): Palette {
  return PALETTES.find((palette) => palette.id === paletteId) ?? PALETTES[0];
}

function relativeLuminance(hexColour: string): number {
  const channels = [1, 3, 5].map((start) => parseInt(hexColour.slice(start, start + 2), 16) / 255);
  const [red, green, blue] = channels.map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** WCAG contrast ratio between two opaque colours (1 to 21). */
export function contrastRatio(first: string, second: string): number {
  const [lighter, darker] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Ink or white, whichever reads better on the colour. */
function readableTextOn(hexColour: string): string {
  return contrastRatio("#14110a", hexColour) >= contrastRatio("#ffffff", hexColour) ? "#14110a" : "#ffffff";
}

/** Blend two opaque colours; weight 1 gives `towards`. */
function mixColours(from: string, towards: string, weight: number): string {
  const channel = (hex: string, start: number) => parseInt(hex.slice(start, start + 2), 16);
  const mixed = [1, 3, 5].map((start) => Math.round(channel(from, start) + (channel(towards, start) - channel(from, start)) * weight));
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

/** Moves a colour towards black (negative shade) or white (positive shade), in percent. */
function shadeColour(hexColour: string, shade: number): string {
  if (shade === 0) return hexColour;
  return mixColours(hexColour, shade < 0 ? "#000000" : "#ffffff", Math.abs(shade) / 100);
}

/** Primary and secondary first, then the remaining swatches, cycling if the palette is short. */
function channelColours(palette: Palette, primary: string, secondary: string): string[] {
  const others = palette.swatches.filter((swatch) => swatch !== primary && swatch !== secondary);
  const ordered = [primary, secondary, ...others];
  return [0, 1, 2, 3, 4, 5].map((index) => ordered[index % ordered.length]);
}

type SceneColours = {
  bg: string; text: string; muted: string; line: string; lineStrong: string;
  brand: string; secondary: string; success: string; warning: string; error: string;
};

/** The same colour roles exist twice: on the page ("--") and on cards ("--card-"). globals.css swaps them inside a card. */
function sceneVariables(prefix: "--" | "--card-", colours: SceneColours): Record<string, string> {
  return {
    [`${prefix}bg`]: colours.bg,
    [`${prefix}text`]: colours.text,
    [`${prefix}muted`]: colours.muted,
    [`${prefix}line`]: colours.line,
    [`${prefix}line-strong`]: colours.lineStrong,
    [`${prefix}brand`]: colours.brand,
    [`${prefix}on-brand`]: readableTextOn(colours.brand),
    [`${prefix}secondary`]: colours.secondary,
    [`${prefix}success`]: colours.success,
    [`${prefix}warning`]: colours.warning,
    [`${prefix}error`]: colours.error,
  };
}

const READABLE_TEXT = 4.5;
const READABLE_GRAPHIC = 3;

/**
 * The page colours after the visitor darkens or lightens the background. The palette's own text
 * is kept while it still reads on the new background; once it doesn't, the page switches to ink
 * or white text and rebuilds the muted text, lines and reply colours around it.
 */
function shadePageColours(page: SceneColours, shade: number): SceneColours {
  if (shade === 0) return page;
  const bg = shadeColour(page.bg, shade);
  const hasReadableText = contrastRatio(page.text, bg) >= READABLE_TEXT;
  // Pure black or white: on mid-tone backgrounds only these reach 4.5:1.
  const flippedText = contrastRatio("#000000", bg) >= contrastRatio("#ffffff", bg) ? "#000000" : "#ffffff";
  const text = hasReadableText ? page.text : flippedText;
  const isLightText = relativeLuminance(text) > 0.5;
  // Nudge a colour towards the text until it reads; it keeps its hue instead of turning into plain text.
  const keepIfReadable = (colour: string, minimum: number) => {
    const hex = colour.slice(0, 7);
    for (let weight = 0; weight < 1; weight += 0.1) {
      const candidate = mixColours(hex, text, weight);
      if (contrastRatio(candidate, bg) >= minimum) return candidate;
    }
    return text;
  };
  const status = isLightText ? { success: "#9dffb0", error: "#ffc2b8" } : { success: "#0b4a1f", error: "#7a0f1c" };

  return {
    bg,
    text,
    muted: keepIfReadable(hasReadableText ? page.muted : mixColours(text, bg, 0.28), READABLE_TEXT),
    line: hasReadableText ? page.line : `${text}33`,
    lineStrong: hasReadableText ? page.lineStrong : `${text}b3`,
    brand: keepIfReadable(page.brand, READABLE_GRAPHIC),
    secondary: keepIfReadable(page.secondary, READABLE_GRAPHIC),
    success: keepIfReadable(hasReadableText ? page.success : status.success, READABLE_TEXT),
    warning: keepIfReadable(page.warning, READABLE_TEXT),
    error: keepIfReadable(hasReadableText ? page.error : status.error, READABLE_TEXT),
  };
}

export function themeVariables(choice: ThemeChoice): Record<string, string> {
  const palette = findPalette(choice.paletteId);
  const fontPair = FONT_PAIRS.find((pair) => pair.id === choice.fontPairId) ?? FONT_PAIRS[0];
  const primary = palette.swatches[choice.primary] ?? palette.swatches[0];
  const secondary = palette.swatches[choice.secondary] ?? palette.swatches[1] ?? primary;
  const [email, linkedin, voice, dialer, whatsapp, sms] = channelColours(palette, primary, secondary);
  const status = palette.status ?? STATUS_COLOURS[palette.mode];
  const onCards: SceneColours = { ...palette.base, brand: primary, secondary, ...status };
  const desk = palette.desk;
  const designedPage: SceneColours = desk
    ? { ...desk, brand: desk.accent, secondary: desk.accent, warning: desk.text }
    : onCards;
  const onPage = shadePageColours(designedPage, choice.backgroundShade ?? 0);

  return {
    "--scheme": palette.mode,
    ...sceneVariables("--", onPage),
    ...sceneVariables("--card-", onCards),
    "--surface": palette.base.surface,
    "--surface-2": palette.base.surface2,
    "--email": email,
    "--linkedin": linkedin,
    "--voice": voice,
    "--dialer": dialer,
    "--whatsapp": whatsapp,
    "--sms": sms,
    // Third-party logos are drawn for a white background, whatever the palette.
    "--logo-tile": "#ffffff",
    "--font-display": `var(${fontPair.display}), system-ui, sans-serif`,
    "--font-sans": `var(${fontPair.body}), system-ui, sans-serif`,
    "--font-mono": `var(${fontPair.mono}), ui-monospace, monospace`,
  };
}

// Bumping the version drops saved themes. v2: the page/card split. v3: Olive Mint became the default, so everyone sees it once.
export const THEME_STORAGE_KEY = "portfolio-theme-v3";

/** Runs before first paint so a saved theme never flashes the default. Kept tiny and dependency-free. */
export const APPLY_SAVED_THEME_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("${THEME_STORAGE_KEY}"));if(s&&s.vars){var r=document.documentElement.style;for(var k in s.vars)r.setProperty(k,s.vars[k])}}catch(e){}`;
