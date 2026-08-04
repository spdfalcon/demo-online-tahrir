"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Boxes,
  Building2,
  ChevronDown,
  CircleCheck,
  ClipboardList,
  Contact,
  Home,
  Package,
  Plug,
  Receipt,
  Search,
  Settings,
  ShoppingBag,
  Users,
  UsersRound,
  Wallet,
  Warehouse,
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  Radio,
  X,
  Compass,
  MonitorSmartphone,
  Sparkles,
} from "lucide-react";
import { navigation, type NavItem } from "@/lib/constants/nav";
import { usePersona } from "@/lib/demo/persona";
import { cn } from "@/lib/utils/cn";

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  خانه: Home,
  "مدیریت کاربران": Users,
  مخاطبین: Contact,
  کالاها: Package,
  خریدها: ArrowDownToLine,
  "فروش‌ها": ArrowUpFromLine,
  "انتقال موجودی": ShoppingBag,
  "تعدیل موجودی": Boxes,
  "هزینه‌ها": Receipt,
  خزانه: Wallet,
  گزارشات: ClipboardList,
  "الگوهای اعلان": Bell,
  تنظیمات: Settings,
  "ارتباط با مشتری (CRM)": Radio,
  "منابع انسانی": UsersRound,
  ضروریات: CircleCheck,
  انبارگردانی: Warehouse,
  "وب سرویس": Plug,
  "شروع سریع": Compass,
};

type NavSection = {
  id: string;
  label: string;
  labels: string[];
};

const sections: NavSection[] = [
  {
    id: "daily",
    label: "عملیات روزانه",
    labels: [
      "خانه",
      "مدیریت کاربران",
      "مخاطبین",
      "کالاها",
      "خریدها",
      "فروش‌ها",
      "انتقال موجودی",
      "تعدیل موجودی",
      "انبارگردانی",
    ],
  },
  {
    id: "finance",
    label: "مالی و گزارش",
    labels: ["هزینه‌ها", "خزانه", "گزارشات"],
  },
  {
    id: "growth",
    label: "رشد و پشتیبانی",
    labels: ["ارتباط با مشتری (CRM)", "منابع انسانی", "ضروریات"],
  },
  {
    id: "system",
    label: "سیستم",
    labels: ["تنظیمات", "الگوهای اعلان", "وب سرویس"],
  },
];

/**
 * چند آیتم منو به یک مسیر با کوئری متفاوت اشاره می‌کنند (مثل مشتریان و
 * تأمین‌کنندگان روی /contacts). پس کوئری هم باید در تطبیق دیده شود، وگرنه
 * هر دو هم‌زمان فعال نشان داده می‌شوند.
 */
function pathMatches(href: string, pathname: string, search = "") {
  const [clean, query] = href.split("?");
  if (clean === "/") return pathname === "/";
  const pathOk = pathname === clean || pathname.startsWith(`${clean}/`);
  if (!pathOk) return false;
  return query ? search === query : true;
}

function isGroupActive(item: NavItem, pathname: string, search = "") {
  return item.children?.some((child) =>
    pathMatches(child.href, pathname, search),
  );
}

function filterNavItem(item: NavItem, query: string): NavItem | null {
  if (!query.trim()) return item;
  const q = query.trim();
  if (!item.children) {
    return item.label.includes(q) ? item : null;
  }
  if (item.label.includes(q)) return item;
  const children = item.children.filter((child) => child.label.includes(q));
  if (children.length === 0) return null;
  return { ...item, children };
}

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const { persona, canSee } = usePersona();
  const [expanded, setExpanded] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  const filteredNavigation = useMemo(() => {
    return navigation
      .filter((item) => canSee(item.label))
      .map((item) => filterNavItem(item, query))
      .filter((item): item is NavItem => item !== null);
  }, [query, canSee]);

  const sectioned = useMemo(() => {
    const byLabel = new Map(filteredNavigation.map((item) => [item.label, item]));
    const used = new Set<string>();
    const result = sections
      .map((section) => {
        const items = section.labels
          .map((label) => byLabel.get(label))
          .filter((item): item is NavItem => Boolean(item));
        items.forEach((item) => used.add(item.label));
        return { ...section, items };
      })
      .filter((section) => section.items.length > 0);

    const orphans = filteredNavigation.filter((item) => !used.has(item.label));
    if (orphans.length > 0) {
      result.push({
        id: "other",
        label: "سایر",
        labels: orphans.map((o) => o.label),
        items: orphans,
      });
    }
    return result;
  }, [filteredNavigation]);

  useEffect(() => {
    const activeGroups = navigation
      .filter((item) => item.children && isGroupActive(item, pathname, search))
      .map((item) => item.label);
    setExpanded((prev) => Array.from(new Set([...prev, ...activeGroups])));
  }, [pathname, search]);

  useEffect(() => {
    if (!query.trim()) return;
    const matchingGroups = filteredNavigation
      .filter((item) => item.children?.length)
      .map((item) => item.label);
    setExpanded((prev) => Array.from(new Set([...prev, ...matchingGroups])));
  }, [query, filteredNavigation]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 4);
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const toggleGroup = (label: string) => {
    setExpanded((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label],
    );
  };

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex h-dvh max-h-dvh w-[min(19rem,100vw)] shrink-0 flex-col overflow-hidden border-l border-teal-900/10 bg-[#f7fbfa] shadow-2xl shadow-slate-900/10 transition-transform duration-300 ease-out lg:static lg:h-full lg:max-h-none lg:w-70 lg:translate-x-0 lg:shadow-none dark:border-white/5 dark:bg-[#101722]",
          "print:hidden",
          "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
          open ? "translate-x-0" : "translate-x-full lg:translate-x-0",
        )}
      >
        <div className="relative shrink-0 overflow-hidden border-b border-teal-900/10 px-4 pb-3.5 pt-4">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_100%_0%,rgba(15,118,110,0.14),transparent_55%),linear-gradient(180deg,#ffffff_0%,#f3faf8_100%)] dark:bg-[radial-gradient(120%_80%_at_100%_0%,rgba(45,212,191,0.12),transparent_55%),linear-gradient(180deg,#141c28_0%,#101722_100%)]"
          />
          <div className="relative flex items-start gap-3">
            <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-teal-600 to-teal-800 text-sm font-bold text-white shadow-md shadow-teal-900/20 ring-1 ring-white/30">
              آت
              <span className="absolute -bottom-0.5 -left-0.5 size-2.5 rounded-full border-2 border-[#f7fbfa] bg-emerald-400 dark:border-[#101722]" />
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="truncate text-[15px] font-semibold tracking-tight text-slate-900">
                آنلاین تحریر
              </p>
              <p className="mt-0.5 truncate text-[11px] text-slate-500">
                پنل مدیریت چندکاناله
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 transition hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40 lg:hidden"
              aria-label="بستن منو"
            >
              <X className="size-4" />
            </button>
          </div>

          <label className="relative mt-3.5 block">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در منو…"
              className="h-10 w-full cursor-text rounded-xl border border-slate-200/90 bg-white/90 pr-10 pl-9 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-600/15"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
                className="absolute top-1/2 left-2.5 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="پاک کردن جستجو"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </label>
        </div>

        <div
          className={cn(
            "pointer-events-none h-px bg-linear-to-l from-transparent via-slate-300/70 to-transparent transition-opacity",
            scrolled ? "opacity-100" : "opacity-0",
          )}
        />

        <nav
          ref={navRef}
          id="side-bar"
          className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 py-3 scrollbar-gutter-stable"
        >
          <Link
            href="/getting-started"
            onClick={onClose}
            className={cn(
              "group relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40",
              pathMatches("/getting-started", pathname)
                ? "bg-teal-700 text-white shadow-md shadow-teal-900/15"
                : "border border-teal-700/10 bg-linear-to-l from-teal-50 to-white text-teal-900 hover:border-teal-700/20 hover:from-teal-100/80",
            )}
          >
            <span
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-lg transition",
                pathMatches("/getting-started", pathname)
                  ? "bg-white/15"
                  : "bg-teal-600/10 text-teal-700 group-hover:bg-teal-600/15",
              )}
            >
              <Sparkles className="size-4" />
            </span>
            <span className="min-w-0 flex-1 truncate">شروع سریع</span>
            <Compass
              className={cn(
                "size-4 shrink-0 opacity-70",
                pathMatches("/getting-started", pathname)
                  ? "text-teal-100"
                  : "text-teal-600",
              )}
            />
          </Link>

          {sectioned.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white/70 px-4 py-8 text-center">
              <p className="text-sm font-medium text-slate-700">موردی یافت نشد</p>
              <p className="mt-1 text-xs text-slate-500">
                عبارت دیگری برای جستجو امتحان کنید
              </p>
            </div>
          ) : (
            sectioned.map((section) => (
              <div key={section.id} className="space-y-1">
                <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                  {section.label}
                </p>
                <div className="space-y-0.5">
                  {section.items.map((item) => (
                    <NavNode
                      key={item.label}
                      item={item}
                      pathname={pathname}
                      search={search}
                      expanded={expanded.includes(item.label)}
                      onToggle={() => toggleGroup(item.label)}
                      onNavigate={onClose}
                      forceOpenChildren={Boolean(query.trim())}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </nav>

        <div className="shrink-0 border-t border-teal-900/10 bg-white/70 p-3 backdrop-blur-sm">
          <Link
            href="/pos/create"
            onClick={onClose}
            className="mb-2.5 flex cursor-pointer items-center gap-3 rounded-xl bg-linear-to-l from-teal-800 to-teal-600 px-3 py-2.5 text-sm font-semibold text-white shadow-md shadow-teal-900/20 transition duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
          >
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-white/15">
              <MonitorSmartphone className="size-4" />
            </span>
            <span className="min-w-0 flex-1 truncate">باز کردن صندوق</span>
          </Link>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
            <div className="flex size-8 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
              {persona.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">
                {persona.name}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {persona.role}
              </p>
            </div>
            <span className="size-2 shrink-0 rounded-full bg-emerald-500" />
          </div>
        </div>
      </aside>
    </>
  );
}

function NavNode({
  item,
  pathname,
  search,
  expanded,
  onToggle,
  onNavigate,
  forceOpenChildren,
}: {
  item: NavItem;
  pathname: string;
  search: string;
  expanded: boolean;
  onToggle: () => void;
  onNavigate: () => void;
  forceOpenChildren: boolean;
}) {
  const Icon = icons[item.label] ?? Building2;
  const openGroup = expanded || forceOpenChildren;

  if (!item.children) {
    const active = item.href
      ? pathMatches(item.href, pathname, search)
      : false;
    return (
      <Link
        href={item.href ?? "#"}
        onClick={onNavigate}
        className={cn(
          "group relative flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40",
          active
            ? "bg-white text-teal-800 shadow-sm ring-1 ring-teal-700/15"
            : "text-slate-600 hover:bg-white/80 hover:text-slate-900",
        )}
      >
        {active ? (
          <span className="absolute inset-y-2 right-0 w-0.5 rounded-full bg-teal-600" />
        ) : null}
        <span
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-lg transition",
            active
              ? "bg-teal-600/10 text-teal-700"
              : "bg-transparent text-slate-500 group-hover:bg-slate-100 group-hover:text-slate-700",
          )}
        >
          <Icon className="size-4" />
        </span>
        <span className="truncate">{item.label}</span>
      </Link>
    );
  }

  const groupActive = isGroupActive(item, pathname, search);

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={openGroup}
        className={cn(
          "group flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40",
          groupActive
            ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80"
            : "text-slate-600 hover:bg-white/80 hover:text-slate-900",
        )}
      >
        <span
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-lg transition",
            groupActive
              ? "bg-teal-600/10 text-teal-700"
              : "text-slate-500 group-hover:bg-slate-100 group-hover:text-slate-700",
          )}
        >
          <Icon className="size-4" />
        </span>
        <span className="min-w-0 flex-1 truncate text-right">{item.label}</span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-slate-400 transition duration-200",
            openGroup && "rotate-180 text-slate-600",
          )}
        />
      </button>

      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-200 ease-out",
          openGroup ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="relative mt-1 mb-1.5 space-y-0.5 pr-4 pl-1">
            <div className="absolute top-1 bottom-1 right-[1.35rem] w-px bg-linear-to-b from-slate-200 via-slate-200 to-transparent" />
            {item.children.map((child) => {
              const active = pathMatches(child.href, pathname, search);
              return (
                <Link
                  key={`${child.href}-${child.label}`}
                  href={child.href}
                  onClick={onNavigate}
                  className={cn(
                    "relative mr-7 flex cursor-pointer items-center rounded-lg px-3 py-1.5 text-[13px] transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40",
                    active
                      ? "bg-teal-600/10 font-medium text-teal-800"
                      : "text-slate-500 hover:bg-white hover:text-slate-800",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-1/2 right-[-1.05rem] size-1.5 -translate-y-1/2 rounded-full border border-slate-200 bg-white transition",
                      active && "border-teal-600 bg-teal-600",
                    )}
                  />
                  <span className="truncate">{child.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
