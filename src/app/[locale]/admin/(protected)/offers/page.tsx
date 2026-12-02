import { I18N_KEYS } from "@/constants/i18n";
import { getDictionary, getLocalizedText, resolveLocale, t } from "@/lib/i18n";
import { getActiveOffers } from "@/lib/content-repository";

export default async function AdminOffersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const offers = await getActiveOffers();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t(dict, I18N_KEYS.ADMIN.OFFERS)}</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {offers.map((o) => (
          <div key={o.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">
              {getLocalizedText(o.title, locale)}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {getLocalizedText(o.description, locale)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
