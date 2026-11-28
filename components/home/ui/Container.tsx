import { cn } from "@/lib/cn";

/** The homepage container: 1152px of content, 20px side padding under 640px and 32px from 640px. */
export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1216px] px-5 sm:px-8", className)}>{children}</div>;
}
