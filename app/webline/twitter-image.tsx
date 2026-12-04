// Same card for X/Twitter as for Open Graph.
export { default, alt, size, contentType } from "./opengraph-image";

// Segment config is read from this file itself (a re-exported `revalidate` is
// not picked up), so the price on the card refreshes on the same clock as
// opengraph-image.tsx.
export const revalidate = 600;
