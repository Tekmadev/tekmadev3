import { cn } from "@/lib/cn";

/**
 * The pill button look, as plain classes. No "use client": server components
 * may call buttonClass() for a plain <a> (a function exported from a client
 * module cannot be called on the server). Interactive buttons and tracked
 * links use ButtonLink / Button, which wrap these.
 */
export type ButtonVariant = "primary" | "secondary" | "onBand";
export type ButtonSize = "md" | "lg";

/** md is the 44px nav and card pill, lg the 56px hero and band pill. */
export const BUTTON_SIZE: Record<ButtonSize, string> = {
  md: "h-11 px-5 text-[15px]",
  lg: "h-14 px-7 text-[16px]",
};

export const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  // Ink on bone by day, bone on ink at night: the token flips, the job stays.
  primary: "bg-ink text-bg hover:bg-ink-2",
  secondary: "border border-line-strong bg-transparent text-ink hover:border-ink/40 hover:bg-ink/[0.03]",
  // Inside the booking band only.
  onBand: "bg-on-band text-band hover:bg-on-band-2",
};

/**
 * Feedback moves a child, never the control (motion M4): give the label
 * `buttonLabelClass` so a press sinks it 1px; colours ease over 150ms. With
 * reduced motion only the colour changes.
 */
export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string): string {
  return cn(
    "group relative inline-flex shrink-0 touch-manipulation select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-medium transition-colors duration-150 ease-out",
    "disabled:cursor-not-allowed disabled:opacity-50",
    BUTTON_SIZE[size],
    BUTTON_VARIANT[variant],
    className,
  );
}

/** The label span inside a pill: sinks 1px on press. */
export const buttonLabelClass = "transition-transform duration-100 ease-out motion-safe:group-active:translate-y-px";
