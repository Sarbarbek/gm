"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CarFront,
  MessageSquare,
  MapPin,
  Tag,
  Users,
  LogOut,
  ArrowLeft,
} from "lucide-react";
import { I18N_KEYS, type Locale } from "@/constants/i18n";
import { API_ROUTES, ROUTES } from "@/constants/routes";
import { t, type Dictionary } from "@/lib/i18n";
import type { SessionPayload } from "@/lib/auth";

interface AdminShellProps {
  locale: Locale;
  dict: Dictionary;
  session: SessionPayload;
  children: React.ReactNode;
}

export function AdminShell({ locale, dict, session, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const navLinks = [
    { href: `/${locale}${ROUTES.ADMIN}`, label: t(dict, I18N_KEYS.ADMIN.DASHBOARD), icon: LayoutDashboard },
    { href: `/${locale}${ROUTES.ADMIN_CARS}`, label: t(dict, I18N_KEYS.ADMIN.CARS), icon: CarFront },
    { href: `/${locale}${ROUTES.ADMIN_LEADS}`, label: t(dict, I18N_KEYS.ADMIN.LEADS), icon: MessageSquare },
    { href: `/${locale}${ROUTES.ADMIN_DEALERS}`, label: t(dict, I18N_KEYS.ADMIN.DEALERS), icon: MapPin },
    { href: `/${locale}${ROUTES.ADMIN_OFFERS}`, label: t(dict, I18N_KEYS.ADMIN.OFFERS), icon: Tag },
    ...(session.role === "SUPER_ADMIN"
      ? [{ href: `/${locale}${ROUTES.ADMIN_USERS}`, label: t(dict, I18N_KEYS.ADMIN.USERS), icon: Users }]
      : []),
  ];

  async function handleLogout() {
    await fetch(API_ROUTES.AUTH_LOGOUT, { method: "POST" });
    router.push(`/${locale}${ROUTES.ADMIN_LOGIN}`);
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="flex w-64 shrink-0 flex-col bg-[#0b1221] text-slate-300">
        <div className="border-b border-slate-800 px-5 py-4">
          <p className="text-sm font-bold text-white">{t(dict, I18N_KEYS.ADMIN.TITLE)}</p>
          <p className="mt-0.5 truncate text-xs text-slate-400">{session.email}</p>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#d49b35] text-[#0b1221]"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-800 p-3">
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {t(dict, I18N_KEYS.ADMIN.BACK_TO_SITE)}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-300 hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            {t(dict, I18N_KEYS.ADMIN.LOGOUT)}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6 sm:p-8">{children}</main>
    </div>
  );
}
