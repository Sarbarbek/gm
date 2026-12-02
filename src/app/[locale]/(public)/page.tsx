import Link from "next/link";
import { ShieldCheck, Calculator, MapPin, ArrowRight } from "lucide-react";
import { I18N_KEYS } from "@/constants/i18n";
import { ROUTES } from "@/constants/routes";
import { getDictionary, resolveLocale, t } from "@/lib/i18n";
import { getAllCars } from "@/lib/cars-repository";
import { CarCard } from "@/components/CarCard";
import { LeadForm } from "@/components/LeadForm";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const cars = await getAllCars(true);

  const featuredCars = cars.slice(0, 6);
  const categories = [
    { key: "SUV", label: t(dict, I18N_KEYS.CATEGORIES.SUV), count: cars.filter((c) => c.category === "SUV").length },
    { key: "CARS-SEDAN", label: t(dict, I18N_KEYS.CATEGORIES.CARS_SEDAN), count: cars.filter((c) => c.category === "CARS-SEDAN").length },
    { key: "LCV", label: t(dict, I18N_KEYS.CATEGORIES.LCV), count: cars.filter((c) => c.category === "LCV").length },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0b1221] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-block rounded-full border border-[#d49b35]/40 bg-[#d49b35]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#d49b35]">
              {t(dict, I18N_KEYS.HOME.HERO_BADGE)}
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t(dict, I18N_KEYS.HOME.HERO_TITLE)}
            </h1>
            <p className="max-w-xl text-base text-slate-300 sm:text-lg">
              {t(dict, I18N_KEYS.HOME.HERO_SUBTITLE)}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/${locale}${ROUTES.MODELS}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#d49b35] px-6 py-3 text-sm font-bold text-[#0b1221] transition-colors hover:bg-[#e5ad47]"
              >
                {t(dict, I18N_KEYS.HOME.HERO_CTA_MODELS)}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/${locale}${ROUTES.CALCULATOR}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <Calculator className="h-4 w-4 text-[#d49b35]" />
                {t(dict, I18N_KEYS.HOME.HERO_CTA_CALC)}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            {featuredCars[0]?.thumbnailImg && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={featuredCars[0].thumbnailImg}
                alt={featuredCars[0].name}
                className="mx-auto max-h-80 w-full object-contain drop-shadow-2xl"
              />
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900">
          {t(dict, I18N_KEYS.HOME.CATEGORIES_TITLE)}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.key}
              href={`/${locale}${ROUTES.MODELS}?category=${cat.key}`}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-[#d49b35]"
            >
              <div>
                <p className="text-base font-bold text-slate-900">{cat.label}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{cat.count}</p>
              </div>
              <ArrowRight className="h-5 w-5 text-[#b37e1e]" />
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Models */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {t(dict, I18N_KEYS.HOME.FEATURED_TITLE)}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t(dict, I18N_KEYS.HOME.FEATURED_SUBTITLE)}
            </p>
          </div>
          <Link
            href={`/${locale}${ROUTES.MODELS}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b37e1e] hover:underline"
          >
            {t(dict, I18N_KEYS.HOME.VIEW_ALL_MODELS)}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCars.map((car) => (
            <CarCard key={car.slug} car={car} locale={locale} dict={dict} />
          ))}
        </div>
      </section>

      {/* Why Us */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {t(dict, I18N_KEYS.HOME.WHY_US_TITLE)}
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6">
              <ShieldCheck className="h-8 w-8 text-[#b37e1e]" />
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                {t(dict, I18N_KEYS.HOME.WHY_1_TITLE)}
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {t(dict, I18N_KEYS.HOME.WHY_1_DESC)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6">
              <Calculator className="h-8 w-8 text-[#b37e1e]" />
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                {t(dict, I18N_KEYS.HOME.WHY_2_TITLE)}
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {t(dict, I18N_KEYS.HOME.WHY_2_DESC)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6">
              <MapPin className="h-8 w-8 text-[#b37e1e]" />
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                {t(dict, I18N_KEYS.HOME.WHY_3_TITLE)}
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {t(dict, I18N_KEYS.HOME.WHY_3_DESC)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Lead Form */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {t(dict, I18N_KEYS.HOME.LEAD_SECTION_TITLE)}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {t(dict, I18N_KEYS.HOME.LEAD_SECTION_SUBTITLE)}
          </p>
        </div>
        <LeadForm dict={dict} cars={cars.map((c) => ({ id: c.id, name: c.name }))} />
      </section>
    </div>
  );
}
