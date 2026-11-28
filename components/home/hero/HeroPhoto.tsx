"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import type { IndustryVariant } from "@/config/home";
import { cn } from "@/lib/cn";
import { EASE_ARRIVE } from "@/components/home/hero/timeline";
import { HERO_SIZES } from "@/components/home/hero/image";
import styles from "@/components/home/hero/hero.module.css";

type Layer = { variant: IndustryVariant; key: number };

/**
 * The industry's still life in its frame (PHASE3_DESIGN.md 5.3, motion M2).
 *
 * The photo the server rendered is preloaded (it is the LCP candidate on
 * phones and desktop alike). A new industry's photo is stacked on top,
 * transparent, and fades in over 300ms once it has decoded; then the old one
 * unmounts. `instant` (the ?for= switch before the demo starts, or reduced
 * motion) swaps without the fade.
 *
 * Dark mode is the same shop after hours: the day photo slightly dimmed, or
 * the after-hours photo when `image.nightSrc` is set. Light visitors never
 * download the night file; dark visitors download both (accepted, so light
 * keeps its preload).
 */
export function HeroPhoto({ variant, instant }: { variant: IndustryVariant; instant: boolean }) {
  const [layers, setLayers] = useState<Layer[]>(() => [{ variant, key: 0 }]);
  const nextKey = useRef(1);
  const revealed = useRef(new Set<number>([0]));
  const nodes = useRef(new Map<number, HTMLDivElement>());
  const instantRef = useRef(instant);
  useEffect(() => {
    instantRef.current = instant;
  }, [instant]);

  // A new industry: stack its photo on top. A photo that never finished
  // loading is dropped; the one on screen stays until the new one is in.
  useEffect(() => {
    setLayers((current) => {
      if (current[current.length - 1].variant.id === variant.id) return current;
      const kept = current.filter((l) => revealed.current.has(l.key)).slice(-2);
      return [...kept, { variant, key: nextKey.current++ }];
    });
  }, [variant]);

  const reveal = useCallback(async (key: number) => {
    const node = nodes.current.get(key);
    if (!node || revealed.current.has(key)) return;
    revealed.current.add(key);
    const still = instantRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) node.style.opacity = "1";
    else await animate(node, { opacity: [0, 1] }, { duration: 0.3, ease: EASE_ARRIVE });
    setLayers((current) => {
      const i = current.findIndex((l) => l.key === key);
      return i <= 0 ? current : current.slice(i);
    });
  }, []);

  return (
    <div className={styles.frame}>
      {layers.map((layer) => (
        <div
          key={layer.key}
          ref={(node) => {
            if (node) nodes.current.set(layer.key, node);
            else nodes.current.delete(layer.key);
          }}
          className={styles.layer}
          // The first photo is in the server HTML and visible from the first paint.
          style={{ opacity: layer.key === 0 ? 1 : 0 }}
        >
          <Photo variant={layer.variant} preload={layer.key === 0} onReady={() => void reveal(layer.key)} />
        </div>
      ))}
    </div>
  );
}

function Photo({ variant, preload, onReady }: { variant: IndustryVariant; preload: boolean; onReady: () => void }) {
  const { src, alt, nightSrc } = variant.image;
  const isDark = () => document.documentElement.classList.contains("dark");
  return (
    <>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={HERO_SIZES}
        preload={preload}
        // The server-rendered photo is the LCP image: its <link rel=preload> and the <img>
        // both carry fetchpriority=high, so it is fetched ahead of the other images.
        fetchPriority={preload ? "high" : undefined}
        className={cn(styles.img, nightSrc ? styles.hasNight : styles.dim)}
        onLoad={() => {
          if (!nightSrc || !isDark()) onReady();
        }}
      />
      {nightSrc ? (
        <Image
          src={nightSrc}
          alt={alt}
          fill
          sizes={HERO_SIZES}
          loading="lazy"
          fetchPriority="high"
          className={cn(styles.img, styles.night)}
          onLoad={() => {
            if (isDark()) onReady();
          }}
        />
      ) : null}
    </>
  );
}
