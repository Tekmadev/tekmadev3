import { business, theme } from "@/config/site";

export const OG_SIZE = { width: 1200, height: 630 } as const;

/**
 * The share card frame (Phase 4): bone paper, ink type, one rule. No glows,
 * gradients or gradient text. `lines` is one sentence set on up to three
 * lines; `accentLast` sets the last line in gold-deep (the root card only,
 * where it says "to book.").
 *
 * Used by the root card, the /webline card and the case study cards, so every
 * share card is the same object. Satori (next/og) needs `display: flex` on
 * every element with more than one child.
 *
 * The face: next/og bundles only Geist Regular, so the 800 weights below
 * render at 400 until a bold font file and the `fonts` option are added (a
 * later owner decision, PHASE4_PLAN A16). Judge a card as it renders: every
 * headline line and the footer must stay on one line.
 */
export function OgFrame({
  label,
  lines,
  accentLast = false,
  note,
  footerLeft,
  footerRight,
}: {
  label: string;
  lines: readonly string[];
  accentLast?: boolean;
  note?: string;
  footerLeft: string;
  footerRight?: string;
}): React.JSX.Element {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: theme.bg,
        color: theme.ink,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        fontFamily: "Geist, Inter, system-ui, sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: -0.8 }}>{business.name}</div>
        <div style={{ display: "flex", fontSize: 22, color: theme.ink3 }}>{label}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {/* Tracking -3px, about -0.036em: a hair looser than first planned, which suits the regular face that renders (and keeps clear of a figure the grep gate bans). */}
        <div style={{ display: "flex", flexDirection: "column", fontSize: 84, fontWeight: 800, letterSpacing: -3, lineHeight: 0.98 }}>
          {lines.map((line, i) => (
            <span key={i} style={{ color: accentLast && i === lines.length - 1 ? theme.goldDeep : theme.ink }}>
              {line}
            </span>
          ))}
        </div>
        {/* Balanced, so a note that needs two lines splits evenly instead of leaving one word alone on the second. */}
        {note ? <div style={{ display: "flex", fontSize: 26, color: theme.ink3, lineHeight: 1.3, maxWidth: 980, textWrap: "balance" }}>{note}</div> : null}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: `1px solid ${theme.lineStrong}`,
          paddingTop: 24,
          fontSize: 20,
          color: theme.ink3,
        }}
      >
        <span>{footerLeft}</span>
        {footerRight ? <span>{footerRight}</span> : null}
      </div>
    </div>
  );
}
