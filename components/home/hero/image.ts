import { getImageProps } from "next/image";
import type { HeroImage } from "@/config/home";

/**
 * The rendered width of the hero photo at each layout (PHASE3_DESIGN.md 5.3):
 * 5 of 12 columns (466px) from 1280px, half the container minus the gutter
 * between 1024 and 1279, and a frame of at most 520px under 1024px, where the
 * photo covers a frame taller than 4:5 and so is drawn about 450 to 520px wide.
 */
export const HERO_SIZES = "(min-width: 1280px) 466px, (min-width: 1024px) calc(50vw - 44px), 520px";

const requested = new Set<string>();

/**
 * Warm the browser cache with the exact file the hero will ask for, so a
 * chip's photo is ready by the time it is chosen. Called on pointerenter and
 * focus. The same props as the <Image> in HeroPhoto, so the URL matches.
 */
export function prefetchHeroImage(image: HeroImage): void {
  if (typeof window === "undefined") return;
  // In dark mode with an after-hours photo, the day photo is display: none and never loads.
  const night = document.documentElement.classList.contains("dark") ? image.nightSrc : undefined;
  for (const src of [night ?? image.src]) {
    if (requested.has(src)) continue;
    requested.add(src);
    const { props } = getImageProps({ src, alt: "", fill: true, sizes: HERO_SIZES });
    const img = new window.Image();
    img.decoding = "async";
    if (props.sizes) img.sizes = props.sizes;
    if (props.srcSet) img.srcset = props.srcSet;
    img.src = props.src;
  }
}
