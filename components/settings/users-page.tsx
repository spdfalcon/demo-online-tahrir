"use client";

import { useMemo, useState } from "react";
import {
  Eye,
  FileSpreadsheet,
  FileText,
  Lock,
  Monitor,
  Pencil,
  Plus,
  Search,
  Store,
  Trash2,
  UserCheck,
  UserRound,
  UserX,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { channelLabels } from "@/lib/data/channels";
import { getLocationName, locations } from "@/lib/data/locations";
import {
  getRoleName,
  getUserDisplayName,
  roles,
  users as initialUsers,
} from "@/lib/data/users";
import type {
  AppUser,
  Channel,
  LocationId,
  RoleId,
  UserStatus,
} from "@/lib/types";
import {
  formatJalaliDateTime,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

type FormTab = "basic" | "access" | "sales" | "more" | "bank" | "hrm";
type ViewTab = "info" | "activity";

const formTabs: Array<{ id: FormTab; label: string }> = [
  { id: "basic", label: "اطلاعات پایه" },
  { id: "access", label: "نقش و دسترسی" },
  { id: "sales", label: "فروش" },
  { id: "more", label: "اطلاعات بیشتر" },
  { id: "bank", label: "جزئیات بانکی" },
  { id: "hrm", label: "HRM و حقوق" },
];

function fullName(user: AppUser) {
  return getUserDisplayName(user);
}

function locationLabel(user: AppUser) {
  if (user.locationIds === "all") return "همه محل‌ها";
  return user.locationIds.map(getLocationName).join("، ");
}

function channelText(channels: Array<Channel | "all">) {
  if (channels.includes("all")) return "همه کانال‌ها";
  return channels.map((c) => channelLabels[c as Channel]).join("، ");
}

export function UsersPage() {
  const [rows, setRows] = useState(initialUsers);
  const [query, setQuery] = useState("");
  const [roleId, setRoleId] = useState<RoleId | "all">("all");
  const [status, setStatus] = useState<UserStatus | "all">("all");
  const [locationId, setLocationId] = useState<LocationId | "all">("all");
  const [channel, setChannel] = useState<Channel | "all">("all");
  const [loginFilter, setLoginFilter] = useState<"all" | "yes" | "no">("all");
  const [toast, setToast] = useState<string | null>(null);

  const [mode, setMode] = useState<"closed" | "create" | "edit" | "view">(
    "closed",
  );
  const [selected, setSelected] = useState<AppUser | null>(null);
  const [formTab, setFormTab] = useState<FormTab>("basic");
  const [viewTab, setViewTab] = useState<ViewTab>("info");
  const [confirmDelete, setConfirmDelete] = useState<AppUser | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((user) => {
      if (roleId !== "all" && user.roleId !== roleId) return false;
      if (status !== "all" && user.status !== status) return false;
      if (loginFilter === "yes" && !user.allowLogin) return false;
      if (loginFilter === "no" && user.allowLogin) return false;
      if (locationId !== "all") {
        if (
          user.locationIds !== "all" &&
          !user.locationIds.includes(locationId)
        ) {
          return false;
        }
      }
      if (channel !== "all") {
        if (
          !user.accessChannels.includes("all") &&
          !user.accessChannels.includes(channel)
        ) {
          return false;
        }
      }
      if (!q) return true;
      const hay = [
        fullName(user),
        user.username,
        user.email ?? "",
        user.mobile ?? "",
        getRoleName(user.roleId),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, query, roleId, status, locationId, channel, loginFilter]);

  const active = rows.filter((u) => u.status === "active").length;
  const allowLoginCount = rows.filter((u) => u.allowLogin).length;
  const onlineUsers = rows.filter(
    (u) =>
      u.accessChannels.includes("all") || u.accessChannels.includes("online"),
  ).length;
  const instoreUsers = rows.filter(
    (u) =>
      u.accessChannels.includes("all") || u.accessChannels.includes("instore"),
  ).length;

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

  const openCreate = () => {
    setSelected(null);
    setFormTab("basic");
    setMode("create");
  };

  const openEdit = (user: AppUser) => {
    setSelected(user);
    setFormTab("basic");
    setMode("edit");
  };

  const openView = (user: AppUser) => {
    setSelected(user);
    setViewTab("info");
    setMode("view");
  };

  const closeModal = () => {
    setMode("closed");
    setSelected(null);
  };

  const toggleStatus = (user: AppUser) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === user.id
          ? {
              ...row,
              status: row.status === "active" ? "inactive" : "active",
              allowLogin: row.status === "active" ? false : row.allowLogin,
            }
          : row,
      ),
    );
    showToast(
      user.status === "active"
        ? "کاربر غیرفعال شد (دمو)"
        : "کاربر فعال شد (دمو)",
    );
  };

  const removeUser = (user: AppUser) => {
    setRows((prev) => prev.filter((row) => row.id !== user.id));
    setConfirmDelete(null);
    showToast("کاربر حذف شد (دمو)");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="کاربران"
        description="مدیریت کاربران پنل — دسترسی شعب حضوری، فروشگاه آنلاین و عمده"
        actions={
          <div className="flex flex-wrap gap-2">
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("خروجی CSV آماده شد (دمو)")}
            >
              <FileText className="ml-1.5 size-4" />
              CSV
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("خروجی Excel آماده شد (دمو)")}
            >
              <FileSpreadsheet className="ml-1.5 size-4" />
              Excel
            </HeaderButton>
            <HeaderButton onClick={openCreate}>
              <Plus className="ml-1.5 size-4" />
              افزودن کاربر
            </HeaderButton>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="کل کاربران"
          value={formatNumber(rows.length)}
          icon={UserRound}
          accent="teal"
        />
        <StatCard
          title="فعال"
          value={formatNumber(active)}
          icon={UserCheck}
          accent="blue"
        />
        <StatCard
          title="اجازه ورود"
          value={formatNumber(allowLoginCount)}
          icon={Lock}
          accent="amber"
        />
        <StatCard
          title="دسترسی آنلاین"
          value={formatNumber(onlineUsers)}
          icon={Monitor}
          accent="slate"
        />
        <StatCard
          title="دسترسی حضوری"
          value={formatNumber(instoreUsers)}
          icon={Store}
          accent="slate"
        />
      </div>

      <Panel title="فهرست کاربران" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو نام، نام کاربری، ایمیل یا موبایل..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={roleId}
            onChange={(e) => setRoleId(e.target.value as RoleId | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه نقش‌ها</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as UserStatus | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="inactive">غیرفعال</option>
          </select>
          <select
            value={locationId}
            onChange={(e) =>
              setLocationId(e.target.value as LocationId | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه محل‌ها</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as Channel | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه کانال‌ها</option>
            <option value="online">آنلاین</option>
            <option value="instore">حضوری</option>
            <option value="wholesale">عمده</option>
          </select>
          <select
            value={loginFilter}
            onChange={(e) =>
              setLoginFilter(e.target.value as "all" | "yes" | "no")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">ورود: همه</option>
            <option value="yes">اجازه ورود</option>
            <option value="no">ورود مجاز نیست</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">نام کاربری</th>
                <th className="px-3 py-2.5 text-right font-medium">نام</th>
                <th className="px-3 py-2.5 text-right font-medium">نقش</th>
                <th className="px-3 py-2.5 text-right font-medium">ایمیل</th>
                <th className="px-3 py-2.5 text-right font-medium">محل‌ها</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">آخرین ورود</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <div className="font-mono text-xs text-slate-600">
                      {user.allowLogin ? user.username : "ورود مجاز نیست"}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {fullName(user)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {getRoleName(user.roleId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">
                    {user.email ?? "—"}
                  </td>
                  <td className="max-w-40 truncate px-3 py-2.5 text-slate-600">
                    {locationLabel(user)}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {user.accessChannels.includes("all") ? (
                        <Badge variant="muted">همه</Badge>
                      ) : (
                        user.accessChannels.map((c) => (
                          <ChannelBadge key={c} channel={c as Channel} />
                        ))
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-slate-500">
                    {formatJalaliDateTime(user.lastLoginAt)}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-col gap-1">
                      <Badge
                        variant={user.status === "active" ? "success" : "muted"}
                      >
                        {user.status === "active" ? "فعال" : "غیرفعال"}
                      </Badge>
                      {!user.allowLogin && (
                        <Badge variant="danger">بدون ورود</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="مشاهده"
                        onClick={() => openView(user)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-teal-700"
                      >
                        <Eye className="size-4" />
                      </button>
                      <button
                        type="button"
                        title="ویرایش"
                        onClick={() => openEdit(user)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-teal-700"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        title={
                          user.status === "active" ? "غیرفعال‌سازی" : "فعال‌سازی"
                        }
                        onClick={() => toggleStatus(user)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-amber-700"
                      >
                        {user.status === "active" ? (
                          <UserX className="size-4" />
                        ) : (
                          <UserCheck className="size-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        title="حذف"
                        onClick={() => setConfirmDelete(user)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-3 py-8 text-center text-sm text-slate-500"
                  >
                    کاربری با این فیلترها یافت نشد
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          نمایش {formatNumber(filtered.length)} از {formatNumber(rows.length)}{" "}
          کاربر
        </p>
      </Panel>

      <Modal
        open={mode === "create" || mode === "edit"}
        onClose={closeModal}
        title={mode === "edit" ? "ویرایش کاربر" : "افزودن کاربر"}
        className="max-h-[90vh] max-w-3xl overflow-hidden"
      >
        <div className="flex max-h-[calc(90vh-4rem)] flex-col gap-3">
          <OpsTabs tabs={formTabs} value={formTab} onChange={setFormTab} />
          <form
            className="min-h-0 flex-1 space-y-3 overflow-y-auto pe-1"
            onSubmit={(e) => {
              e.preventDefault();
              showToast(
                mode === "edit"
                  ? "تغییرات کاربر ذخیره شد (دمو)"
                  : "کاربر جدید ثبت شد (دمو)",
              );
              closeModal();
            }}
          >
            {formTab === "basic" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">پیشوند</span>
                  <input
                    className={field}
                    defaultValue={selected?.prefix ?? ""}
                    placeholder="آقا / خانم"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">نام *</span>
                  <input
                    className={field}
                    defaultValue={selected?.name ?? ""}
                    required
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    نام خانوادگی
                  </span>
                  <input
                    className={field}
                    defaultValue={selected?.lastName ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">ایمیل *</span>
                  <input
                    type="email"
                    className={field}
                    defaultValue={selected?.email ?? ""}
                    required
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    نام کاربری
                  </span>
                  <input
                    className={field}
                    defaultValue={selected?.username ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">موبایل</span>
                  <input
                    className={field}
                    defaultValue={selected?.mobile ?? ""}
                  />
                </label>
                {!selected && (
                  <>
                    <label className="block text-sm">
                      <span className="mb-1 block text-xs text-slate-600">
                        کلمه عبور *
                      </span>
                      <input type="password" className={field} required />
                    </label>
                    <label className="block text-sm">
                      <span className="mb-1 block text-xs text-slate-600">
                        تأیید رمز عبور *
                      </span>
                      <input type="password" className={field} required />
                    </label>
                  </>
                )}
                <label className="flex items-center gap-2 text-sm sm:col-span-2">
                  <input
                    type="checkbox"
                    defaultChecked={selected?.status !== "inactive"}
                    className="size-4 rounded border-slate-300 text-teal-700"
                  />
                  فعال است؟
                </label>
                <label className="flex items-center gap-2 text-sm sm:col-span-2">
                  <input
                    type="checkbox"
                    defaultChecked={selected?.allowLogin ?? true}
                    className="size-4 rounded border-slate-300 text-teal-700"
                  />
                  اجازه ورود به پنل
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    defaultChecked={selected?.enableServiceStaffPin ?? false}
                    className="size-4 rounded border-slate-300 text-teal-700"
                  />
                  فعال کردن پین نیروهای خدمات (صندوق)
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    پین کارکنان
                  </span>
                  <input
                    className={field}
                    defaultValue={selected?.serviceStaffPin ?? ""}
                    placeholder="مثلاً ۴ رقم برای POS"
                  />
                </label>
              </div>
            )}

            {formTab === "access" && (
              <div className="space-y-4">
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">نقش *</span>
                  <select
                    className={field}
                    defaultValue={selected?.roleId ?? "cashier"}
                  >
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    شعبه پیش‌فرض
                  </span>
                  <select
                    className={field}
                    defaultValue={selected?.defaultLocationId ?? "LOC-VN"}
                  >
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} (
                        {loc.type === "online"
                          ? "آنلاین"
                          : loc.type === "store"
                            ? "حضوری"
                            : "انبار"}
                        )
                      </option>
                    ))}
                  </select>
                </label>
                <div>
                  <p className="mb-2 text-xs font-medium text-slate-600">
                    دسترسی به مکان‌ها
                  </p>
                  <label className="mb-2 flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      defaultChecked={selected?.locationIds === "all"}
                      className="size-4 rounded border-slate-300 text-teal-700"
                    />
                    همه مکان‌ها
                  </label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {locations.map((loc) => (
                      <label
                        key={loc.id}
                        className="flex items-center gap-2 rounded-lg border border-slate-100 px-3 py-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          defaultChecked={
                            selected?.locationIds === "all" ||
                            selected?.locationIds?.includes(loc.id)
                          }
                          className="size-4 rounded border-slate-300 text-teal-700"
                        />
                        <span>
                          {loc.name}
                          <span className="mr-1 text-xs text-slate-400">
                            ·{" "}
                            {loc.type === "online"
                              ? "سایت"
                              : loc.type === "store"
                                ? "شعبه"
                                : "انبار"}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium text-slate-600">
                    کانال دسترسی (آنلاین / حضوری / عمده)
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {(
                      [
                        ["all", "همه کانال‌ها"],
                        ["online", "آنلاین"],
                        ["instore", "حضوری"],
                        ["wholesale", "عمده"],
                      ] as const
                    ).map(([value, label]) => (
                      <label
                        key={value}
                        className="flex items-center gap-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          defaultChecked={
                            selected?.accessChannels.includes(value) ??
                            value === "instore"
                          }
                          className="size-4 rounded border-slate-300 text-teal-700"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {formTab === "sales" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    درصد پورسانت فروش (%)
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    className={field}
                    defaultValue={selected?.salesCommissionPercent ?? 0}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    حداکثر درصد تخفیف فروش
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    className={field}
                    defaultValue={selected?.maxSalesDiscountPercent ?? ""}
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    مخاطبین مجاز
                  </span>
                  <select
                    className={field}
                    defaultValue={selected?.allowedContacts ?? "all"}
                  >
                    <option value="all">همه مخاطبین</option>
                    <option value="selected">فقط مخاطبین انتخاب‌شده</option>
                  </select>
                </label>
                <p className="sm:col-span-2 text-xs text-slate-500">
                  پورسانت برای نماینده عمده/آنلاین و سقف تخفیف برای صندوقدار
                  حضوری اعمال می‌شود.
                </p>
              </div>
            )}

            {formTab === "more" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">جنسیت</span>
                  <select
                    className={field}
                    defaultValue={selected?.gender ?? "unspecified"}
                  >
                    <option value="unspecified">نامشخص</option>
                    <option value="male">مرد</option>
                    <option value="female">زن</option>
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    وضعیت تأهل
                  </span>
                  <input
                    className={field}
                    defaultValue={selected?.maritalStatus ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    گروه خون
                  </span>
                  <input
                    className={field}
                    defaultValue={selected?.bloodGroup ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    شماره تماس جایگزین
                  </span>
                  <input
                    className={field}
                    defaultValue={selected?.altPhone ?? ""}
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    آدرس دائمی
                  </span>
                  <textarea
                    className={cn(field, "h-20 py-2")}
                    defaultValue={selected?.permanentAddress ?? ""}
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    آدرس فعلی
                  </span>
                  <textarea
                    className={cn(field, "h-20 py-2")}
                    defaultValue={selected?.currentAddress ?? ""}
                  />
                </label>
              </div>
            )}

            {formTab === "bank" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    نام دارنده حساب
                  </span>
                  <input
                    className={field}
                    defaultValue={selected?.bank?.accountHolder ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    شماره حساب
                  </span>
                  <input
                    className={field}
                    defaultValue={selected?.bank?.accountNumber ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">نام بانک</span>
                  <input
                    className={field}
                    defaultValue={selected?.bank?.bankName ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    کد شناسه بانک
                  </span>
                  <input
                    className={field}
                    defaultValue={selected?.bank?.bankCode ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">شعبه</span>
                  <input
                    className={field}
                    defaultValue={selected?.bank?.branch ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    شناسه پرداخت‌کننده مالیات
                  </span>
                  <input
                    className={field}
                    defaultValue={selected?.bank?.taxPayerId ?? ""}
                  />
                </label>
              </div>
            )}

            {formTab === "hrm" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">بخش</span>
                  <input
                    className={field}
                    defaultValue={selected?.hrm?.department ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">عنوان</span>
                  <input
                    className={field}
                    defaultValue={selected?.hrm?.jobTitle ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    محل کار اصلی
                  </span>
                  <select
                    className={field}
                    defaultValue={
                      selected?.hrm?.primaryWorkLocationId ?? "all"
                    }
                  >
                    <option value="all">همه محل‌ها</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    حقوق پایه
                  </span>
                  <input
                    type="number"
                    className={field}
                    defaultValue={selected?.hrm?.baseSalary ?? ""}
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    چرخه پرداخت
                  </span>
                  <select
                    className={field}
                    defaultValue={selected?.hrm?.paymentCycle ?? "month"}
                  >
                    <option value="month">ماه</option>
                    <option value="week">هفته</option>
                    <option value="day">روز</option>
                  </select>
                </label>
              </div>
            )}

            <div className="sticky bottom-0 flex justify-end gap-2 border-t border-slate-100 bg-white pt-3">
              <HeaderButton variant="secondary" type="button" onClick={closeModal}>
                انصراف
              </HeaderButton>
              <HeaderButton type="submit">ذخیره</HeaderButton>
            </div>
          </form>
        </div>
      </Modal>

      <Modal
        open={mode === "view" && !!selected}
        onClose={closeModal}
        title={selected ? `مشاهده کاربر · ${fullName(selected)}` : "مشاهده کاربر"}
        className="max-h-[90vh] max-w-3xl overflow-hidden"
      >
        {selected && (
          <div className="flex max-h-[calc(90vh-4rem)] flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={selected.status === "active" ? "success" : "muted"}
              >
                {selected.status === "active" ? "فعال" : "غیرفعال"}
              </Badge>
              <Badge variant={selected.allowLogin ? "info" : "danger"}>
                {selected.allowLogin ? "اجازه ورود" : "ورود مجاز نیست"}
              </Badge>
              <span className="text-sm text-slate-600">
                {getRoleName(selected.roleId)}
              </span>
              <div className="mr-auto">
                <HeaderButton
                  variant="secondary"
                  onClick={() => openEdit(selected)}
                >
                  <Pencil className="ml-1.5 size-3.5" />
                  ویرایش
                </HeaderButton>
              </div>
            </div>

            <OpsTabs
              tabs={[
                { id: "info" as const, label: "اطلاعات کاربر" },
                { id: "activity" as const, label: "فعالیت‌ها" },
              ]}
              value={viewTab}
              onChange={setViewTab}
            />

            <div className="min-h-0 flex-1 overflow-y-auto pe-1">
              {viewTab === "info" && (
                <div className="space-y-4 text-sm">
                  <dl className="grid gap-3 sm:grid-cols-2">
                    <ViewField label="نام کاربری" value={selected.username} />
                    <ViewField label="ایمیل" value={selected.email ?? "—"} />
                    <ViewField label="موبایل" value={selected.mobile ?? "—"} />
                    <ViewField
                      label="شعبه پیش‌فرض"
                      value={getLocationName(selected.defaultLocationId)}
                    />
                    <ViewField label="محل‌ها" value={locationLabel(selected)} />
                    <ViewField
                      label="کانال‌ها"
                      value={channelText(selected.accessChannels)}
                    />
                    <ViewField
                      label="پورسانت فروش"
                      value={`${formatNumber(selected.salesCommissionPercent)}٪`}
                    />
                    <ViewField
                      label="سقف تخفیف"
                      value={
                        selected.maxSalesDiscountPercent != null
                          ? `${formatNumber(selected.maxSalesDiscountPercent)}٪`
                          : "—"
                      }
                    />
                    <ViewField
                      label="مخاطبین مجاز"
                      value={
                        selected.allowedContacts === "all"
                          ? "همه"
                          : "انتخاب‌شده"
                      }
                    />
                    <ViewField
                      label="آخرین ورود"
                      value={formatJalaliDateTime(selected.lastLoginAt)}
                    />
                    <ViewField
                      label="تاریخ ایجاد"
                      value={formatJalaliDateTime(selected.createdAt)}
                    />
                    <ViewField
                      label="پین صندوق"
                      value={
                        selected.enableServiceStaffPin
                          ? selected.serviceStaffPin ?? "فعال"
                          : "غیرفعال"
                      }
                    />
                  </dl>

                  {(selected.hrm || selected.bank) && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {selected.hrm && (
                        <div className="rounded-lg border border-slate-100 p-3">
                          <p className="mb-2 text-xs font-semibold text-slate-700">
                            جزئیات HRM
                          </p>
                          <dl className="space-y-1.5 text-xs text-slate-600">
                            <div>بخش: {selected.hrm.department ?? "—"}</div>
                            <div>عنوان: {selected.hrm.jobTitle ?? "—"}</div>
                            <div>
                              حقوق پایه:{" "}
                              {selected.hrm.baseSalary != null
                                ? formatMoney(selected.hrm.baseSalary, false)
                                : "—"}
                            </div>
                          </dl>
                        </div>
                      )}
                      {selected.bank && (
                        <div className="rounded-lg border border-slate-100 p-3">
                          <p className="mb-2 text-xs font-semibold text-slate-700">
                            جزئیات بانکی
                          </p>
                          <dl className="space-y-1.5 text-xs text-slate-600">
                            <div>
                              دارنده: {selected.bank.accountHolder ?? "—"}
                            </div>
                            <div>بانک: {selected.bank.bankName ?? "—"}</div>
                            <div>
                              شماره: {selected.bank.accountNumber ?? "—"}
                            </div>
                          </dl>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {viewTab === "activity" && (
                <div className="space-y-2">
                  {(selected.activities?.length ?? 0) === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                      فعالیت ثبت‌شده‌ای نیست
                    </p>
                  ) : (
                    selected.activities!.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2.5"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {item.action}
                          </p>
                          {item.detail && (
                            <p className="mt-0.5 text-xs text-slate-500">
                              {item.detail}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {item.channel && item.channel !== "system" && (
                            <ChannelBadge channel={item.channel} />
                          )}
                          <span className="text-xs text-slate-400">
                            {formatJalaliDateTime(item.at)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="حذف کاربر"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              آیا از حذف «{fullName(confirmDelete)}» مطمئن هستید؟ این عمل در دمو
              فقط از لیست فعلی حذف می‌کند.
            </p>
            <div className="flex justify-end gap-2">
              <HeaderButton
                variant="secondary"
                onClick={() => setConfirmDelete(null)}
              >
                انصراف
              </HeaderButton>
              <button
                type="button"
                onClick={() => removeUser(confirmDelete)}
                className="inline-flex h-9 items-center rounded-lg bg-rose-600 px-3 text-sm font-medium text-white hover:bg-rose-700"
              >
                حذف
              </button>
            </div>
          </div>
        )}
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function ViewField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <dt className="text-[11px] text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-slate-800">{value}</dd>
    </div>
  );
}
