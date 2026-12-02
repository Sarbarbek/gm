"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, CarFront, ShieldCheck } from "lucide-react";
import { I18N_KEYS, LOCALE_LABELS, SUPPORTED_LOCALES, type Locale } from "@/constants/i18n";
import { ROUTES } from "@/constants/routes";
import { t, type Dictionary } from "@/lib/i18n";

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
}

export function Navbar({ locale, dict }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navItems = [
    { href: `/${locale}${ROUTES.HOME === "/" ? "" : ROUTES.HOME}`, label: t(dict, I18N_KEYS.NAV.HOME) },
    { href: `/${locale}${ROUTES.MODELS}`, label: t(dict, I18N_KEYS.NAV.MODELS) },
    { href: `/${locale}${ROUTES.CALCULATOR}`, label: t(dict, I18N_KEYS.NAV.CALCULATOR) },
    { href: `/${locale}${ROUTES.COMPARE}`, label: t(dict, I18N_KEYS.NAV.COMPARE) },
    { href: `/${locale}${ROUTES.DEALERS}`, label: t(dict, I18N_KEYS.NAV.DEALERS) },
    { href: `/${locale}${ROUTES.OFFERS}`, label: t(dict, I18N_KEYS.NAV.OFFERS) },
  ];

  const switchLocalePath = (targetLocale: Locale) => {
    if (!pathname) return `/${targetLocale}`;
    const segments = pathname.split("/");
    if (segments.length > 1 && (SUPPORTED_LOCALES as readonly string[]).includes(segments[1])) {
      segments[1] = targetLocale;
      return segments.join("/") || `/${targetLocale}`;
    }
    return `/${targetLocale}${pathname}`;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href={`/${locale}`} className="flex items-center gap-2.5 font-bold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b1221] text-[#d49b35]">
            <CarFront className="h-5 w-5" />
          </span>
          <span className="text-base tracking-tight sm:text-lg">
            {t(dict, I18N_KEYS.COMMON.BRAND_NAME)}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  active ? "text-[#b37e1e]" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {SUPPORTED_LOCALES.map((loc) => (
              <Link
                key={loc}
                href={switchLocalePath(loc)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold uppercase transition-colors ${
                  loc === locale
                    ? "bg-[#0b1221] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title={LOCALE_LABELS[loc]}
              >
                {loc}
              </Link>
            ))}
          </div>

          <Link
            href={`/${locale}${ROUTES.ADMIN}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#b37e1e]" />
            {t(dict, I18N_KEYS.NAV.ADMIN)}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="flex gap-1.5">
                {SUPPORTED_LOCALES.map((loc) => (
                  <Link
                    key={loc}
                    href={switchLocalePath(loc)}
                    onClick={() => setOpen(false)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold uppercase ${
                      loc === locale
                        ? "bg-[#0b1221] text-white"
                        : "border border-slate-200 text-slate-700"
                    }`}
                  >
                    {loc}
                  </Link>
                ))}
              </div>
              <Link
                href={`/${locale}${ROUTES.ADMIN}`}
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-[#b37e1e]"
              >
                {t(dict, I18N_KEYS.NAV.ADMIN)}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
