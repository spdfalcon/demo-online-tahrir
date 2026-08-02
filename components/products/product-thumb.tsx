import { cn } from "@/lib/utils/cn";
import type { Product } from "@/lib/types";

const tones: Record<Product["imageTone"], string> = {
  teal: "bg-teal-100 text-teal-800",
  blue: "bg-blue-100 text-blue-800",
  amber: "bg-amber-100 text-amber-800",
  rose: "bg-rose-100 text-rose-800",
  slate: "bg-slate-100 text-slate-700",
};

export function ProductThumb({
  product,
  className,
}: {
  product: Pick<Product, "name" | "imageTone">;
  className?: string;
}) {
  const initials = product.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <div
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold",
        tones[product.imageTone],
        className,
      )}
    >
      {initials}
    </div>
  );
}
