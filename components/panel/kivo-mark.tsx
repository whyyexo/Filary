import { FilaryMark } from "@/components/brand/filary-mark";
import { cn } from "@/lib/utils";

/** Icon mark. Color follows `currentColor`. */
export function KivoMark({ className }: { className?: string }) {
  return <FilaryMark className={cn("inline-block shrink-0", className)} />;
}
