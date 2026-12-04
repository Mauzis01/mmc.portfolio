export type GlyphName = "person" | "mail" | "tick" | "cross" | "minus" | "pointer" | "clock" | "page" | "linkedin" | "compass";

const GLYPH_PATHS: Record<GlyphName, string> = {
  person: "M8 8.2a2.9 2.9 0 1 0 0-5.8 2.9 2.9 0 0 0 0 5.8ZM2.6 14.6c.5-3 2.6-4.6 5.4-4.6s4.9 1.6 5.4 4.6Z",
  mail: "M2 4h12v8.5H2zM2.3 4.4 8 9l5.7-4.6",
  tick: "M3 8.5l3.2 3.2L13 4.8",
  cross: "M4 4l8 8M12 4l-8 8",
  minus: "M4 8h8",
  pointer: "M4.5 2.5v9.2l2.4-2.1 1.7 3.9 1.7-.8-1.7-3.8h3.2Z",
  clock: "M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 4.8V8l2.2 1.6",
  page: "M4 2h5.5L12 4.5V14H4ZM6 7.5h4M6 10.5h4",
  linkedin: "M3.6 7v6M3.6 3.6v.4M7.4 13V7M7.4 9.6a2.6 2.6 0 0 1 5.2 0V13",
  compass: "M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM10.6 5.4 9 9l-3.6 1.6L7 7Z",
};

/** A 16-unit line icon in the current text colour (styled by .lv-glyph in live.css). */
export function Glyph({ name }: { name: GlyphName }) {
  return (
    <svg className="lv-glyph" data-glyph={name} viewBox="0 0 16 16" aria-hidden="true">
      <path d={GLYPH_PATHS[name]} />
    </svg>
  );
}
