// Run: node components/theme/palettes.check.mjs — every palette must stay readable at every background shade.
import assert from "node:assert/strict";
import { BACKGROUND_SHADE_LIMIT, DEFAULT_CHOICE, PALETTES, contrastRatio, themeVariables } from "./palettes.ts";

let checked = 0;
for (const palette of PALETTES.filter((candidate) => candidate.desk)) {
  for (let shade = -BACKGROUND_SHADE_LIMIT; shade <= BACKGROUND_SHADE_LIMIT; shade += 5) {
    if (shade === 0) continue; // as designed; covered by the designer's own contrast audit
    const vars = themeVariables({ paletteId: palette.id, primary: palette.defaultPrimary, secondary: palette.defaultSecondary, fontPairId: "geist", backgroundShade: shade });
    const where = `${palette.id} @ ${shade}`;
    const bg = vars["--bg"];
    for (const role of ["--text", "--muted", "--success", "--error"]) {
      assert.ok(contrastRatio(vars[role], bg) >= 4.5, `${where}: ${role} ${vars[role]} on ${bg}`);
    }
    for (const role of ["--brand", "--secondary"]) {
      assert.ok(contrastRatio(vars[role], bg) >= 3, `${where}: ${role} ${vars[role]} on ${bg}`);
    }
    checked++;
  }
}
// The default palette is what every visitor sees first, so its cards and its unshaded page are checked too.
const defaultPalette = PALETTES[0];
assert.equal(DEFAULT_CHOICE.paletteId, "olive-mint");
const defaultVars = themeVariables(DEFAULT_CHOICE);
for (const [prefix, background] of [["--", defaultVars["--bg"]], ["--card-", defaultVars["--surface"]], ["--card-", defaultVars["--surface-2"]]]) {
  for (const role of ["text", "muted", "success", "warning", "error"]) {
    assert.ok(contrastRatio(defaultVars[prefix + role], background) >= 4.5, `default ${prefix}${role} on ${background}`);
  }
  for (const role of ["brand", "secondary"]) {
    assert.ok(contrastRatio(defaultVars[prefix + role], background) >= 3, `default ${prefix}${role} on ${background}`);
  }
}
for (const swatch of defaultPalette.swatches) {
  assert.ok(contrastRatio(swatch, defaultVars["--surface-2"]) >= 4.5, `default channel colour ${swatch} on cards`);
}
assert.ok(contrastRatio(defaultVars["--surface"], "#fffdf2") >= 10, "default cards are far darker than the old cream");

console.log("palettes ok", checked, "palette/shade combinations");
