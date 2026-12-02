import { I18N_KEYS } from "@/constants/i18n";
import { getDictionary, resolveLocale, t } from "@/lib/i18n";
import { getAllCars } from "@/lib/cars-repository";
import { CreditCalculatorWidget } from "@/components/CreditCalculatorWidget";

export default async function CalculatorPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ car?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const { car } = await searchParams;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const cars = await getAllCars(true);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">
          {t(dict, I18N_KEYS.CALCULATOR.TITLE)}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {t(dict, I18N_KEYS.CALCULATOR.SUBTITLE)}
        </p>
      </div>

      <CreditCalculatorWidget cars={cars} dict={dict} initialCarSlug={car} />
    </div>
  );
}
