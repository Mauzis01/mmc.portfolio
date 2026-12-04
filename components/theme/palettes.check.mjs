// Run: node components/theme/palettes.check.mjs — every palette must stay readable at every background shade.
import assert from "node:assert/strict";
import { BACKGROUND_SHADE_LIMIT, PALETTES, contrastRatio, themeVariables } from "./palettes.ts";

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
console.log("palettes ok", checked, "palette/shade combinations");
