"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import {
  Boxes,
  Building2,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  CircleCheck,
  ClipboardList,
  Compass,
  Contact,
  Home,
  Package,
  PanelRightClose,
  PanelRightOpen,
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
} from "lucide-react";
import { navigation, type NavItem } from "@/lib/constants/nav";
import { cn } from "@/lib/utils/cn";

const icons: Record<string, ComponentType<{ className?: string }>> = {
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
  label: string | null;
  labels: string[];
};

const sections: NavSection[] = [
  { id: "home", label: null, labels: ["خانه"] },
  {
    id: "ops",
    label: "عملیات روزانه",
    labels: [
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
    id: "people",
    label: "افراد و ارتباط",
    labels: ["مدیریت کاربران", "ارتباط با مشتری (CRM)", "منابع انسانی"],
  },
  {
    id: "system",
    label: "سیستم",
    labels: ["الگوهای اعلان", "تنظیمات", "ضروریات", "وب سرویس"],
  },
];

const COLLAPSE_KEY = "ot-sidebar-collapsed";

function pathMatches(href: string, pathname: string) {
  const clean = href.split("?")[0];
  if (clean === "/") return pathname === "/";
  return pathname === clean || pathname.startsWith(`${clean}/`);
}

function isGroupActive(item: NavItem, pathname: string) {
  return item.children?.some((child) => pathMatches(child.href, pathname));
}

function normalizeQuery(value: string) {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("fa");
}

function itemMatchesQuery(item: NavItem, query: string) {
  if (!query) return true;
  if (normalizeQuery(item.label).includes(query)) return true;
  return (
    item.children?.some((child) =>
      normalizeQuery(child.label).includes(query),
    ) ?? false
  );
}

function filteredChildren(item: NavItem, query: string) {
  if (!query || !item.children) return item.children ?? [];
  if (normalizeQuery(item.label).includes(query)) return item.children;
  return item.children.filter((child) =>
    normalizeQuery(child.label).includes(query),
  );
}

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const searchId = useId();
  const navRef = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const normalizedQuery = normalizeQuery(query);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const activeGroups = navigation
      .filter((item) => item.children && isGroupActive(item, pathname))
      .map((item) => item.label);
    setExpanded((prev) => Array.from(new Set([...prev, ...activeGroups])));
  }, [pathname]);

  useEffect(() => {
    if (!normalizedQuery) return;
    const matching = navigation
      .filter(
        (item) => item.children && itemMatchesQuery(item, normalizedQuery),
      )
      .map((item) => item.label);
    setExpanded((prev) => Array.from(new Set([...prev, ...matching])));
  }, [normalizedQuery]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 4);
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const navByLabel = useMemo(() => {
    const map = new Map(navigation.map((item) => [item.label, item]));
    return map;
  }, []);

  const visibleSections = useMemo(() => {
    return sections
      .map((section) => ({
        ...section,
        items: section.labels
          .map((label) => navByLabel.get(label))
          .filter((item): item is NavItem => Boolean(item))
          .filter((item) => itemMatchesQuery(item, normalizedQuery)),
      }))
      .filter((section) => section.items.length > 0);
  }, [navByLabel, normalizedQuery]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      if (next) setQuery("");
      return next;
    });
  };

  const toggleGroup = (label: string) => {
    if (collapsed) {
      setCollapsed(false);
      try {
        localStorage.setItem(COLLAPSE_KEY, "0");
      } catch {
        /* ignore */
      }
      setExpanded((prev) =>
        prev.includes(label) ? prev : [...prev, label],
      );
      return;
    }
    setExpanded((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label],
    );
  };

  const gettingStartedActive = pathMatches("/getting-started", pathname);

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex flex-col border-l border-teal-900/10 bg-[linear-gradient(180deg,#f8fafc_0%,#ffffff_28%,#ffffff_100%)] shadow-xl transition-[width,transform] duration-300 ease-out lg:static lg:shadow-none",
          "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
          "motion-reduce:transition-none",
          collapsed ? "lg:w-19" : "lg:w-72",
          "w-[min(20rem,100vw)]",
          open ? "translate-x-0" : "translate-x-full lg:translate-x-0",
        )}
        aria-label="منوی اصلی"
      >
        <div
          className={cn(
            "relative flex h-16 shrink-0 items-center gap-2 border-b border-slate-200/80 px-3",
            scrolled && "shadow-[0_1px_0_0_rgba(15,23,42,0.06)]",
            collapsed && "lg:flex-col lg:justify-center lg:gap-2 lg:py-3 lg:h-auto",
          )}
        >
          <Link
            href="/"
            onClick={onClose}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-3 rounded-xl outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-teal-600/40",
              collapsed && "lg:flex-none lg:justify-center",
            )}
            title="آنلاین تحریر"
          >
            <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-sm font-bold text-white shadow-sm shadow-teal-900/20">
              آت
              <span className="absolute -bottom-0.5 -left-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-400" />
            </div>
            <div
              className={cn(
                "min-w-0 transition-opacity duration-200",
                collapsed && "lg:hidden",
              )}
            >
              <p className="truncate text-sm font-semibold text-slate-900">
                آنلاین تحریر
              </p>
              <p className="truncate text-[11px] text-slate-500">
                پنل مدیریت یکپارچه
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
            aria-label="بستن منو"
          >
            <X className="size-4" />
          </button>

          <button
            type="button"
            onClick={toggleCollapsed}
            className="hidden size-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 lg:inline-flex"
            aria-label={collapsed ? "باز کردن سایدبار" : "جمع کردن سایدبار"}
            title={collapsed ? "باز کردن" : "جمع کردن"}
          >
            {collapsed ? (
              <PanelRightOpen className="size-4" />
            ) : (
              <PanelRightClose className="size-4" />
            )}
          </button>
        </div>

        <div
          className={cn(
            "shrink-0 space-y-2 px-3 pt-3",
            collapsed && "lg:px-2",
          )}
        >
          <div
            className={cn(
              "relative",
              collapsed && "lg:hidden",
            )}
          >
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جستجو در منو..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-10 pl-9 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute top-1/2 left-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="پاک کردن جستجو"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <Link
            href="/getting-started"
            onClick={onClose}
            title="شروع سریع"
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40",
              gettingStartedActive
                ? "bg-teal-700 text-white shadow-sm shadow-teal-900/15"
                : "bg-teal-50/80 text-teal-900 ring-1 ring-teal-700/10 hover:bg-teal-100/80",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <Compass
              className={cn(
                "size-5 shrink-0",
                gettingStartedActive ? "text-white" : "text-teal-700",
              )}
            />
            <span className={cn("truncate", collapsed && "lg:hidden")}>
              شروع سریع
            </span>
            <ChevronsLeft
              className={cn(
                "mr-auto size-4 opacity-60 transition group-hover:-translate-x-0.5",
                collapsed && "lg:hidden",
                gettingStartedActive ? "text-teal-100" : "text-teal-700",
              )}
            />
          </Link>
        </div>

        <nav
          ref={navRef}
          className={cn(
            "mt-2 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 pb-4",
            collapsed && "lg:px-2",
          )}
          id="side-bar"
        >
          {visibleSections.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-3 py-8 text-center">
              <p className="text-sm font-medium text-slate-700">نتیجه‌ای نبود</p>
              <p className="mt-1 text-xs text-slate-500">
                عبارت دیگری برای منو امتحان کنید
              </p>
            </div>
          ) : (
            visibleSections.map((section) => (
              <div key={section.id} className="space-y-1">
                {section.label ? (
                  <p
                    className={cn(
                      "px-2 pb-1 text-[11px] font-semibold tracking-wide text-slate-400",
                      collapsed && "lg:px-0 lg:text-center lg:text-[10px]",
                    )}
                  >
                    {collapsed ? (
                      <span className="hidden lg:inline">•</span>
                    ) : null}
                    <span className={cn(collapsed && "lg:hidden")}>
                      {section.label}
                    </span>
                  </p>
                ) : null}

                {section.items.map((item) => {
                  const Icon = icons[item.label] ?? Building2;

                  if (!item.children) {
                    const active = item.href
                      ? pathMatches(item.href, pathname)
                      : false;
                    return (
                      <Link
                        key={item.label}
                        href={item.href ?? "#"}
                        onClick={onClose}
                        title={item.label}
                        className={cn(
                          "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition duration-200",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40",
                          active
                            ? "bg-teal-50 text-teal-900 shadow-sm shadow-teal-900/5"
                            : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900",
                          collapsed && "lg:justify-center lg:px-0",
                        )}
                      >
                        {active ? (
                          <span className="absolute top-1/2 right-0 h-6 w-0.5 -translate-y-1/2 rounded-full bg-teal-700" />
                        ) : null}
                        <Icon
                          className={cn(
                            "size-5 shrink-0",
                            active ? "text-teal-700" : "text-slate-500",
                          )}
                        />
                        <span
                          className={cn("truncate", collapsed && "lg:hidden")}
                        >
                          {item.label}
                        </span>
                      </Link>
                    );
                  }

                  const openGroup =
                    expanded.includes(item.label) || Boolean(normalizedQuery);
                  const groupActive = isGroupActive(item, pathname);
                  const children = filteredChildren(item, normalizedQuery);

                  return (
                    <div key={item.label} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => toggleGroup(item.label)}
                        title={item.label}
                        aria-expanded={openGroup}
                        className={cn(
                          "relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition duration-200",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40",
                          groupActive
                            ? "bg-slate-100/90 text-slate-900"
                            : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900",
                          collapsed && "lg:justify-center lg:px-0",
                        )}
                      >
                        {groupActive ? (
                          <span className="absolute top-1/2 right-0 h-6 w-0.5 -translate-y-1/2 rounded-full bg-teal-600/70" />
                        ) : null}
                        <Icon
                          className={cn(
                            "size-5 shrink-0",
                            groupActive ? "text-teal-700" : "text-slate-500",
                          )}
                        />
                        <span
                          className={cn(
                            "truncate text-right",
                            collapsed && "lg:hidden",
                          )}
                        >
                          {item.label}
                        </span>
                        <ChevronDown
                          className={cn(
                            "mr-auto size-4 shrink-0 text-slate-400 transition duration-200",
                            openGroup && "rotate-180",
                            collapsed && "lg:hidden",
                          )}
                        />
                      </button>

                      <div
                        className={cn(
                          "grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none",
                          openGroup && !collapsed
                            ? "grid-rows-[1fr]"
                            : "grid-rows-[0fr]",
                          collapsed && "lg:hidden",
                        )}
                      >
                        <div className="overflow-hidden">
                          <div className="relative mt-0.5 mb-1 pr-10">
                            <div className="absolute top-1 bottom-1 right-[1.35rem] w-px bg-linear-to-b from-slate-200 via-slate-200 to-transparent" />
                            <div className="space-y-0.5">
                              {children.map((child) => {
                                const active = pathMatches(
                                  child.href,
                                  pathname,
                                );
                                return (
                                  <Link
                                    key={`${child.href}-${child.label}`}
                                    href={child.href}
                                    onClick={onClose}
                                    className={cn(
                                      "relative block truncate rounded-lg px-3 py-2 text-[13px] transition duration-150",
                                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40",
                                      active
                                        ? "bg-teal-50 font-medium text-teal-800"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800",
                                    )}
                                  >
                                    {active ? (
                                      <span className="absolute top-1/2 right-1.5 size-1.5 -translate-y-1/2 rounded-full bg-teal-600" />
                                    ) : null}
                                    {child.label}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </nav>

        <div
          className={cn(
            "shrink-0 border-t border-slate-200/80 bg-white/90 px-3 py-3 backdrop-blur",
            collapsed && "lg:px-2",
          )}
        >
          <div
            className={cn(
              "flex items-center gap-3 rounded-xl bg-slate-50 px-2.5 py-2 ring-1 ring-slate-200/70",
              collapsed && "lg:justify-center lg:px-0 lg:py-2.5",
            )}
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
              م
            </div>
            <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
              <p className="truncate text-sm font-medium text-slate-900">
                مدیر سیستم
              </p>
              <p className="truncate text-[11px] text-slate-500">
                آنلاین تحریر · دمو
              </p>
            </div>
            <button
              type="button"
              onClick={toggleCollapsed}
              className={cn(
                "hidden size-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-slate-700 lg:inline-flex",
                collapsed && "lg:hidden",
              )}
              aria-label="جمع کردن سایدبار"
              title="جمع کردن"
            >
              <ChevronsRight className="size-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
