"use client";

import { useEffect, useState } from "react";
import "./theme-picker.css";
import { DEFAULT_CHOICE, PALETTES, THEME_STORAGE_KEY, findPalette, themeVariables, type ThemeChoice } from "./palettes";

function applyTheme(choice: ThemeChoice) {
  const variables = themeVariables(choice);
  const rootStyle = document.documentElement.style;
  for (const [name, value] of Object.entries(variables)) rootStyle.setProperty(name, value);
  localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ choice, vars: variables }));
}

function readSavedChoice(): ThemeChoice {
  try {
    const saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) ?? "null");
    return saved?.choice ?? DEFAULT_CHOICE;
  } catch {
    return DEFAULT_CHOICE;
  }
}

// Preview tool: pick a palette, then which of its colours is primary and secondary.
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
    choose({ paletteId, primary: palette.defaultPrimary, secondary: palette.defaultSecondary });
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
                    {[palette.base.bg, palette.base.surface, ...palette.swatches].map((colour, index) => (
                      <i key={index} style={{ background: colour }} />
                    ))}
                  </span>
                  <span>{palette.name}</span>
                </button>
              </li>
            ))}
          </ul>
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
          <p className="tp-code mono">
            {activePalette.name} · primary {activePalette.swatches[choice.primary]} · secondary {activePalette.swatches[choice.secondary]}
          </p>
        </div>
      )}
      <button type="button" className="tp-toggle" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <span className="tp-dot" /> Theme
      </button>
    </div>
  );
}
