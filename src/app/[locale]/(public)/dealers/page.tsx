import { I18N_KEYS } from "@/constants/i18n";
import { getDictionary, resolveLocale, t } from "@/lib/i18n";
import { getActiveDealers } from "@/lib/content-repository";
import { DealersClient } from "@/components/DealersClient";

export default async function DealersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const dealers = await getActiveDealers();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">
          {t(dict, I18N_KEYS.DEALERS.TITLE)}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {t(dict, I18N_KEYS.DEALERS.SUBTITLE)}
        </p>
      </div>

      <DealersClient dealers={dealers} locale={locale} dict={dict} />
    </div>
  );
}
