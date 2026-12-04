"use client";

import { useEffect, useState } from "react";
import "./theme-picker.css";
import { BACKGROUND_SHADE_LIMIT, DEFAULT_CHOICE, FONT_PAIRS, PALETTES, THEME_STORAGE_KEY, findPalette, themeVariables, type ThemeChoice } from "./palettes";

function applyTheme(choice: ThemeChoice) {
  const variables = themeVariables(choice);
  const rootStyle = document.documentElement.style;
  for (const [name, value] of Object.entries(variables)) rootStyle.setProperty(name, value);
  localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ choice, vars: variables }));
}

function readSavedChoice(): ThemeChoice {
  try {
    const saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) ?? "null");
    return { ...DEFAULT_CHOICE, ...saved?.choice };
  } catch {
    return DEFAULT_CHOICE;
  }
}

function describeShade(shade: number): string {
  if (shade === 0) return "as designed";
  return shade < 0 ? `${-shade}% darker` : `${shade}% lighter`;
}

// Preview tool: pick a palette, which of its colours is primary and secondary, and a font pair.
export default function ThemePicker() {
  const [isOpen, setIsOpen] = useState(false);
  const [choice, setChoice] = useState<ThemeChoice>(DEFAULT_CHOICE);

  useEffect(() => setChoice(readSavedChoice()), []);

  function choose(nextChoice: ThemeChoice) {
    setChoice(nextChoice);
    applyTheme(nextChoice);
  }

  function choosePalette(paletteId: string) {
    const palette = findPalette(paletteId);
    choose({ ...choice, paletteId, primary: palette.defaultPrimary, secondary: palette.defaultSecondary, backgroundShade: 0 });
  }

  const activePalette = findPalette(choice.paletteId);

  return (
    <div className="tp">
      {isOpen && (
        <div className="tp-panel" role="dialog" aria-label="Theme picker">
          <p className="tp-title">Palette</p>
          <ul className="tp-palettes">
            {PALETTES.map((palette) => (
              <li key={palette.id}>
                <button
                  type="button"
                  className="tp-palette"
                  aria-pressed={palette.id === choice.paletteId}
                  onClick={() => choosePalette(palette.id)}
                >
                  <span className="tp-strip">
                    {[palette.desk?.bg ?? palette.base.bg, palette.base.surface, ...palette.swatches].map((colour, index) => (
                      <i key={index} style={{ background: colour }} />
                    ))}
                  </span>
                  <span>{palette.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <label className="tp-shade">
            <span className="tp-title">Background · {describeShade(choice.backgroundShade)}</span>
            <input
              type="range"
              min={-BACKGROUND_SHADE_LIMIT}
              max={BACKGROUND_SHADE_LIMIT}
              step={5}
              value={choice.backgroundShade}
              aria-valuetext={describeShade(choice.backgroundShade)}
              onChange={(event) => choose({ ...choice, backgroundShade: Number(event.target.value) })}
            />
            <span className="tp-shade-ends mono" aria-hidden="true"><span>darker</span><span>lighter</span></span>
          </label>
          {(["primary", "secondary"] as const).map((role) => (
            <div key={role} className="tp-role">
              <p className="tp-title">{role}</p>
              <div className="tp-swatches">
                {activePalette.swatches.map((swatch, index) => (
                  <button
                    key={swatch}
                    type="button"
                    className="tp-swatch"
                    style={{ background: swatch }}
                    aria-label={`${role} ${swatch}`}
                    aria-pressed={choice[role] === index}
                    onClick={() => choose({ ...choice, [role]: index })}
                  />
                ))}
              </div>
            </div>
          ))}
          <p className="tp-title">Type</p>
          <ul className="tp-fonts">
            {FONT_PAIRS.map((fontPair) => (
              <li key={fontPair.id}>
                <button
                  type="button"
                  className="tp-font"
                  aria-pressed={fontPair.id === choice.fontPairId}
                  onClick={() => choose({ ...choice, fontPairId: fontPair.id })}
                >
                  {fontPair.name}
                </button>
              </li>
            ))}
          </ul>
          <p className="tp-code mono">
            {activePalette.name} · primary {activePalette.swatches[choice.primary]} · secondary {activePalette.swatches[choice.secondary]} · {choice.fontPairId} · background {choice.backgroundShade}
          </p>
        </div>
      )}
      <button type="button" className="tp-toggle" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <span className="tp-dot" /> Theme
      </button>
    </div>
  );
}
