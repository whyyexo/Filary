import { cn } from "@/lib/utils";

/** Lightweight Field wrapper (v-label-13 / shadcn Field equivalent). */
export function Field({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field"
      className={cn("flex w-full flex-col gap-1.5", className)}
      {...props}
    />
  );
}
