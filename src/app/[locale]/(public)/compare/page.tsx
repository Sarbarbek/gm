import { I18N_KEYS } from "@/constants/i18n";
import { getDictionary, resolveLocale, t } from "@/lib/i18n";
import { getAllCars } from "@/lib/cars-repository";
import { CompareClient } from "@/components/CompareClient";

export default async function ComparePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const cars = await getAllCars(true);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">
          {t(dict, I18N_KEYS.COMPARE.TITLE)}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {t(dict, I18N_KEYS.COMPARE.SUBTITLE)}
        </p>
      </div>

      <CompareClient cars={cars} dict={dict} />
    </div>
  );
}
