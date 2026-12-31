import { cn } from "@/lib/utils";

/** One line that rises from behind its mask. */
export function Rise({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("mask", className)}>
      <span className="reveal inline-block">{children}</span>
    </span>
  );
}
