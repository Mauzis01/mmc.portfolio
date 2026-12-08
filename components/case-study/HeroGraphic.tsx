import type { ComponentType } from "react";
import NetrionViz from "@/components/netrion/NetrionViz";
import NewsletterViz from "@/components/newsletter/NewsletterViz";
import SequencerViz from "@/components/sequencer/SequencerViz";

// Each product's live home graphic. A product without one simply has no graphic in its hero.
const HERO_GRAPHICS: Record<string, ComponentType> = {
  sequencer: SequencerViz,
  newsletter: NewsletterViz,
  netrion: NetrionViz,
};

export default function HeroGraphic({ slug }: { slug: string }) {
  const Graphic = HERO_GRAPHICS[slug];
  if (!Graphic) return null;
  return (
    <div className="on-surface cs-hero-graphic">
      <Graphic />
      <span className="cs-illustrative">simulation · illustrative numbers</span>
    </div>
  );
}
