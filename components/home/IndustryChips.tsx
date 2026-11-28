"use client";

import { hero, variants, type VariantId } from "@/config/home";
import { cn } from "@/lib/cn";
import { homeType } from "@/components/home/ui/type";
import { prefetchHeroImage } from "@/components/home/hero/image";
import styles from "@/components/home/hero/hero.module.css";

/**
 * "Show me this for": the industry switch, as native radios in a fieldset
 * (PHASE3_DESIGN.md 5.3). The legend names the group, the arrow keys move the
 * choice, and the checked state is what assistive tech announces. Each label
 * is styled as the chip; the input inside it is visually hidden and draws its
 * focus ring on the chip.
 *
 * Phones: an even grid with every chip visible and none wider than the rest;
 * the chosen chip is outlined there, so it never reads as the filled button
 * below it. From 640px: two rows, the first half of the list and then the
 * rest, so no chip is left alone on a line; the chosen chip fills with ink.
 *
 * Hovering or focusing a chip warms that industry's photo, so the crossfade
 * starts the moment it is chosen.
 */
export function IndustryChips({
  value,
  onChange,
}: {
  value: VariantId;
  onChange: (id: VariantId) => void;
}): React.JSX.Element {
  const split = Math.floor(variants.length / 2);
  const rows = [variants.slice(0, split), variants.slice(split)];

  return (
    <fieldset className={styles.fieldset}>
      <legend className={cn(homeType.mono, "text-ink-3", styles.legend)}>{hero.legend}</legend>
      <div className={styles.chipList}>
        {rows.map((row, r) => (
          <div key={r} className={styles.chipRow}>
            {row.map((v) => (
              <label key={v.id} className={styles.chip} onPointerEnter={() => prefetchHeroImage(v.image)}>
                <input
                  type="radio"
                  name="industry"
                  value={v.id}
                  checked={value === v.id}
                  onChange={() => onChange(v.id)}
                  onFocus={() => prefetchHeroImage(v.image)}
                  className="sr-only"
                />
                <span className={styles.chipText}>{v.label}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
    </fieldset>
  );
}
