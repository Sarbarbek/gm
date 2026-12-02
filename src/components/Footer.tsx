import Link from "next/link";
import { APP_CONFIG } from "@/constants/app";
import { I18N_KEYS, type Locale } from "@/constants/i18n";
import { ROUTES } from "@/constants/routes";
import { t, type Dictionary } from "@/lib/i18n";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function Footer({ locale, dict }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-[#0b1221] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
        <div>
          <h3 className="text-base font-bold text-white">
            {t(dict, I18N_KEYS.COMMON.BRAND_NAME)}
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            {t(dict, I18N_KEYS.HOME.HERO_SUBTITLE)}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
            {t(dict, I18N_KEYS.FOOTER.NAVIGATION)}
          </h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href={`/${locale}${ROUTES.MODELS}`} className="hover:text-[#d49b35]">
                {t(dict, I18N_KEYS.NAV.MODELS)}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}${ROUTES.CALCULATOR}`} className="hover:text-[#d49b35]">
                {t(dict, I18N_KEYS.NAV.CALCULATOR)}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}${ROUTES.DEALERS}`} className="hover:text-[#d49b35]">
                {t(dict, I18N_KEYS.NAV.DEALERS)}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}${ROUTES.WARRANTY}`} className="hover:text-[#d49b35]">
                {t(dict, I18N_KEYS.NAV.WARRANTY)}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}${ROUTES.FAQ}`} className="hover:text-[#d49b35]">
                {t(dict, I18N_KEYS.NAV.FAQ)}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
            {t(dict, I18N_KEYS.FOOTER.CONTACTS)}
          </h4>
          <p className="mt-3 text-sm text-slate-400">
            {t(dict, I18N_KEYS.FOOTER.HOTLINE)}: <span className="font-semibold text-white">{APP_CONFIG.HOTLINE_PHONE}</span>
          </p>
          <p className="mt-1 text-sm text-slate-400">{APP_CONFIG.CONTACT_EMAIL}</p>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {t(dict, I18N_KEYS.COMMON.BRAND_NAME)}. {t(dict, I18N_KEYS.FOOTER.RIGHTS)}
      </div>
    </footer>
  );
}
