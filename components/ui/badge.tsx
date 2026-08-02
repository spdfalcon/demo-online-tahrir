import { cn } from "@/lib/utils/cn";

const variants: Record<string, string> = {
  default: "bg-slate-100 text-slate-700",
  online: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100",
  instore: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100",
  wholesale: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-100",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-800",
  danger: "bg-rose-50 text-rose-700",
  info: "bg-sky-50 text-sky-700",
  muted: "bg-slate-50 text-slate-600",
};

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: keyof typeof variants;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
