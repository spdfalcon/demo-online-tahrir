"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  action?: { label: string; onClick: () => void };
}

type ToastInput = Omit<ToastItem, "id" | "variant"> & { variant?: ToastVariant };

interface ToastContextValue {
  toast: (input: ToastInput) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const styles: Record<
  ToastVariant,
  { ring: string; icon: typeof CheckCircle2; iconClass: string }
> = {
  success: {
    ring: "ring-emerald-200",
    icon: CheckCircle2,
    iconClass: "text-emerald-600",
  },
  error: { ring: "ring-rose-200", icon: XCircle, iconClass: "text-rose-600" },
  warning: {
    ring: "ring-amber-200",
    icon: AlertTriangle,
    iconClass: "text-amber-600",
  },
  info: { ring: "ring-sky-200", icon: Info, iconClass: "text-sky-600" },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setItems((prev) => [
        ...prev.slice(-3),
        { ...input, id, variant: input.variant ?? "success" },
      ]);
      window.setTimeout(() => dismiss(id), input.action ? 7000 : 4000);
    },
    [dismiss],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      toast,
      dismiss,
      success: (title, description) =>
        toast({ title, description, variant: "success" }),
      error: (title, description) =>
        toast({ title, description, variant: "error" }),
      info: (title, description) =>
        toast({ title, description, variant: "info" }),
    }),
    [toast, dismiss],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 left-4 z-[100] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2 print:hidden"
        role="status"
        aria-live="polite"
      >
        {items.map((item) => {
          const style = styles[item.variant];
          const Icon = style.icon;
          return (
            <div
              key={item.id}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-xl bg-white px-3.5 py-3 shadow-lg ring-1",
                style.ring,
              )}
            >
              <Icon className={cn("mt-0.5 size-5 shrink-0", style.iconClass)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900">
                  {item.title}
                </p>
                {item.description && (
                  <p className="mt-0.5 text-xs leading-5 text-slate-500">
                    {item.description}
                  </p>
                )}
                {item.action && (
                  <button
                    type="button"
                    onClick={() => {
                      item.action?.onClick();
                      dismiss(item.id);
                    }}
                    className="mt-1.5 text-xs font-medium text-teal-700 underline underline-offset-2 hover:text-teal-800"
                  >
                    {item.action.label}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="بستن"
              >
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
