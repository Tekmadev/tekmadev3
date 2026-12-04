import { cn } from "@/lib/cn";

const SIZES = {
  /** The Webline price: 44 / 48px, "CAD" at 16px on the same baseline. */
  lg: { amount: "text-[44px] font-extrabold tracking-[-0.04em] lg:text-[48px]", code: "text-[16px]" },
  /** A fact figure, the Review Magnet price: 28 / 32px. */
  md: { amount: "text-[28px] font-bold tracking-[-0.03em] lg:text-[32px]", code: "text-[14px]" },
} as const;

/**
 * A live price from the products table, already formatted as "$997 CAD".
 * Splits at the last space: the amount large and tabular, the code small in
 * ink-3 on the same baseline. Screen readers get the whole price as one run.
 * Never pass a number from code: a missing price means no <Money> at all.
 */
export function Money({ value, size = "lg", className }: { value: string; size?: keyof typeof SIZES; className?: string }) {
  const cut = value.lastIndexOf(" ");
  const amount = cut > 0 ? value.slice(0, cut) : value;
  const code = cut > 0 ? value.slice(cut + 1) : "";
  const s = SIZES[size];
  return (
    <span className={cn("inline-flex items-baseline gap-2 whitespace-nowrap", className)}>
      <span aria-hidden className={cn("font-display leading-none tabular-nums text-ink", s.amount)}>
        {amount}
      </span>
      {code ? (
        <span aria-hidden className={cn("font-medium leading-none text-ink-3", s.code)}>
          {code}
        </span>
      ) : null}
      <span className="sr-only">{value}</span>
    </span>
  );
}
