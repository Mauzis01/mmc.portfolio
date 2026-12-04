import type { ComponentType } from "react";
import SequencerViz from "@/components/sequencer/SequencerViz";

// The large version of each product's home graphic. A product without one simply has no graphic in its hero.
const HERO_GRAPHICS: Record<string, ComponentType> = {
  sequencer: SequencerViz,
};

export default function HeroGraphic({ slug }: { slug: string }) {
  const Graphic = HERO_GRAPHICS[slug];
  if (!Graphic) return null;
  return (
    <div className="card cs-hero-graphic">
      <Graphic />
      <span className="cs-illustrative">simulation · illustrative numbers</span>
    </div>
  );
}
