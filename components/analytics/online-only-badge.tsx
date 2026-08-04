import { Globe } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** Chip for type-A modules (cart, wishlist, site) that only apply to the online store. */
export function OnlineOnlyBadge({
  className,
  label = "فروشگاه آنلاین",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800",
        className,
      )}
    >
      <Globe className="size-3.5 shrink-0" strokeWidth={1.75} />
      {label}
    </span>
  );
}
