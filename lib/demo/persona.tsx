"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Channel, LocationId } from "@/lib/types";

export const PERSONA_STORAGE_KEY = "online-tahrir:persona";

export interface Persona {
  id: string;
  name: string;
  role: string;
  initials: string;
  /** برچسب بخش‌های سطح اول منو که این نقش می‌بیند؛ "all" یعنی همه */
  allowedNav: string[] | "all";
  /** نقش‌های شعبه‌ای فقط دادهٔ همان محل را می‌بینند */
  lockedLocationId?: LocationId;
  lockedChannel?: Channel;
  landing: string;
  summary: string;
}

export const personas: Persona[] = [
  {
    id: "owner",
    name: "سارا رحیمی",
    role: "مدیر کل",
    initials: "س ر",
    allowedNav: "all",
    landing: "/",
    summary: "دید کامل روی همه شعب، کانال‌ها، مالی و گزارش‌ها",
  },
  {
    id: "branch-manager",
    name: "مینا صالحی",
    role: "مدیر شعبه ونک",
    initials: "م ص",
    allowedNav: [
      "خانه",
      "مخاطبین",
      "کالاها",
      "فروش‌ها",
      "انتقال موجودی",
      "تعدیل موجودی",
      "هزینه‌ها",
      "تحلیل و کنترل",
      "گزارشات",
      "ارتباط با مشتری (CRM)",
      "منابع انسانی",
      "ضروریات",
      "انبارگردانی",
    ],
    lockedLocationId: "LOC-VN",
    landing: "/",
    summary: "فقط عملیات و موجودی شعبه ونک",
  },
  {
    id: "cashier",
    name: "رضا کاظمی",
    role: "صندوقدار شعبه ونک",
    initials: "ر ک",
    allowedNav: ["خانه", "فروش‌ها", "مخاطبین", "کالاها"],
    lockedLocationId: "LOC-VN",
    lockedChannel: "instore",
    landing: "/pos",
    summary: "صندوق، فروش حضوری و مرجوعی همان شعبه",
  },
  {
    id: "warehouse",
    name: "حامد نوری",
    role: "انباردار مرکزی",
    initials: "ح ن",
    allowedNav: [
      "خانه",
      "کالاها",
      "خریدها",
      "انتقال موجودی",
      "تعدیل موجودی",
      "انبارگردانی",
      "گزارشات",
    ],
    lockedLocationId: "LOC-WH",
    landing: "/stock-transfers",
    summary: "خرید، حواله بین شعب، تعدیل و انبارگردانی",
  },
  {
    id: "online-support",
    name: "پویا اکبری",
    role: "پشتیبان فروش آنلاین",
    initials: "پ ا",
    allowedNav: [
      "خانه",
      "فروش‌ها",
      "مخاطبین",
      "ارتباط با مشتری (CRM)",
      "تحلیل و کنترل",
    ],
    lockedLocationId: "LOC-ON",
    lockedChannel: "online",
    landing: "/fulfillment",
    summary: "سفارش سایت، محموله، مرجوعی آنلاین و تیکت",
  },
  {
    id: "accountant",
    name: "الهام فرهادی",
    role: "حسابدار",
    initials: "ا ف",
    allowedNav: [
      "خانه",
      "مخاطبین",
      "هزینه‌ها",
      "خزانه",
      "گزارشات",
      "تحلیل و کنترل",
    ],
    landing: "/account/account",
    summary: "خزانه، هزینه، ترازنامه و گزارش‌های مالی",
  },
];

export const personaMap = Object.fromEntries(
  personas.map((persona) => [persona.id, persona]),
) as Record<string, Persona>;

interface PersonaContextValue {
  persona: Persona;
  setPersonaId: (id: string) => void;
  canSee: (navLabel: string) => boolean;
}

const PersonaContext = createContext<PersonaContextValue | null>(null);

/** نقش جاری در localStorage نگه داشته می‌شود تا بین رفرش‌ها بماند */
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot() {
  try {
    const saved = window.localStorage.getItem(PERSONA_STORAGE_KEY);
    return saved && personaMap[saved] ? saved : "owner";
  } catch {
    return "owner";
  }
}

function getServerSnapshot() {
  return "owner";
}

export function PersonaProvider({ children }: { children: ReactNode }) {
  const personaId = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setPersonaId = useCallback((id: string) => {
    if (!personaMap[id]) return;
    try {
      window.localStorage.setItem(PERSONA_STORAGE_KEY, id);
    } catch {
      // نادیده
    }
    listeners.forEach((listener) => listener());
  }, []);

  const value = useMemo<PersonaContextValue>(() => {
    const persona = personaMap[personaId] ?? personas[0];
    return {
      persona,
      setPersonaId,
      canSee: (navLabel: string) =>
        persona.allowedNav === "all" || persona.allowedNav.includes(navLabel),
    };
  }, [personaId, setPersonaId]);

  return (
    <PersonaContext.Provider value={value}>{children}</PersonaContext.Provider>
  );
}

export function usePersona() {
  const ctx = useContext(PersonaContext);
  if (!ctx) {
    throw new Error("usePersona must be used within PersonaProvider");
  }
  return ctx;
}
