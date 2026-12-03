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
};

export type ThemeChoice = { paletteId: string; primary: number; secondary: number };

export const PALETTES: Palette[] = [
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

export const DEFAULT_CHOICE: ThemeChoice = {
  paletteId: PALETTES[0].id,
  primary: PALETTES[0].defaultPrimary,
  secondary: PALETTES[0].defaultSecondary,
};

const STATUS_COLOURS = {
  dark: { success: "#9dda4f", warning: "#f3b94c", error: "#ff978f" },
  light: { success: "#3f8a2c", warning: "#a86f12", error: "#b8432f" },
};

export function findPalette(paletteId: string): Palette {
  return PALETTES.find((palette) => palette.id === paletteId) ?? PALETTES[0];
}

/** Dark text on light accents, light text on dark ones (WCAG relative luminance). */
function readableTextOn(hexColour: string): string {
  const channels = [1, 3, 5].map((start) => parseInt(hexColour.slice(start, start + 2), 16) / 255);
  const [red, green, blue] = channels.map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luminance > 0.35 ? "#14110a" : "#ffffff";
}

/** Primary and secondary first, then the remaining swatches, cycling if the palette is short. */
function channelColours(palette: Palette, primary: string, secondary: string): string[] {
  const others = palette.swatches.filter((swatch) => swatch !== primary && swatch !== secondary);
  const ordered = [primary, secondary, ...others];
  return [0, 1, 2, 3].map((index) => ordered[index % ordered.length]);
}

export function themeVariables(choice: ThemeChoice): Record<string, string> {
  const palette = findPalette(choice.paletteId);
  const primary = palette.swatches[choice.primary] ?? palette.swatches[0];
  const secondary = palette.swatches[choice.secondary] ?? palette.swatches[1] ?? primary;
  const [email, linkedin, voice, dialer] = channelColours(palette, primary, secondary);
  const status = STATUS_COLOURS[palette.mode];

  return {
    "--scheme": palette.mode,
    "--bg": palette.base.bg,
    "--surface": palette.base.surface,
    "--surface-2": palette.base.surface2,
    "--line": palette.base.line,
    "--line-strong": palette.base.lineStrong,
    "--text": palette.base.text,
    "--muted": palette.base.muted,
    "--faint": palette.base.muted,
    "--brand": primary,
    "--on-brand": readableTextOn(primary),
    "--secondary": secondary,
    "--email": email,
    "--linkedin": linkedin,
    "--voice": voice,
    "--dialer": dialer,
    "--success": status.success,
    "--warning": status.warning,
    "--error": status.error,
  };
}

export const THEME_STORAGE_KEY = "portfolio-theme";

/** Runs before first paint so a saved theme never flashes the default. Kept tiny and dependency-free. */
export const APPLY_SAVED_THEME_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("${THEME_STORAGE_KEY}"));if(s&&s.vars){var r=document.documentElement.style;for(var k in s.vars)r.setProperty(k,s.vars[k])}}catch(e){}`;
