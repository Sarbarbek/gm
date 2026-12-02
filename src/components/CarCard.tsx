import Link from "next/link";
import { ArrowRight, Palette, Layers } from "lucide-react";
import { APP_CONFIG } from "@/constants/app";
import { I18N_KEYS, type Locale } from "@/constants/i18n";
import { ROUTES } from "@/constants/routes";
import { t, type Dictionary } from "@/lib/i18n";
import { formatCurrency } from "@/lib/credit";
import type { CarDTO } from "@/lib/cars-repository";

interface CarCardProps {
  car: CarDTO;
  locale: Locale;
  dict: Dictionary;
}

export function CarCard({ car, locale, dict }: CarCardProps) {
  const imgSrc = car.thumbnailImg || APP_CONFIG.DEFAULT_CAR_IMAGE;
  const priceDisplay =
    car.startingPrice > 0
      ? `${formatCurrency(car.startingPrice, t(dict, I18N_KEYS.COMMON.CURRENCY))} ${t(dict, I18N_KEYS.COMMON.FROM_PRICE)}`
      : car.startingPriceText || "—";

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative flex h-52 items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 p-4">
        <span className="absolute left-3 top-3 rounded-full bg-[#0b1221] px-2.5 py-0.5 text-[11px] font-semibold text-[#d49b35]">
          {car.category}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          alt={car.name}
          className="max-h-44 w-full object-contain transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold text-slate-900">{car.name}</h3>
        <p className="mt-1 text-base font-semibold text-[#b37e1e]">{priceDisplay}</p>

        <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Palette className="h-3.5 w-3.5" />
            {car.colors.length} {t(dict, I18N_KEYS.MODELS.COLORS_COUNT)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" />
            {car.trims.length} {t(dict, I18N_KEYS.MODELS.TRIMS_COUNT)}
          </span>
        </div>

        <div className="mt-auto pt-5">
          <Link
            href={`/${locale}${ROUTES.MODEL_DETAIL(car.slug)}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0b1221]"
          >
            {t(dict, I18N_KEYS.COMMON.DETAILS)}
            <ArrowRight className="h-4 w-4 text-[#d49b35]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
