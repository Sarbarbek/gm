import Link from "next/link";
import { I18N_KEYS } from "@/constants/i18n";
import { ROUTES } from "@/constants/routes";
import { getDictionary, getLocalizedText, resolveLocale, t } from "@/lib/i18n";
import { getActiveOffers } from "@/lib/content-repository";

export default async function OffersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const offers = await getActiveOffers();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">
          {t(dict, I18N_KEYS.OFFERS.TITLE)}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {t(dict, I18N_KEYS.OFFERS.SUBTITLE)}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            {offer.imageUrl && (
              <div className="flex h-52 items-center justify-center bg-slate-50 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={offer.imageUrl}
                  alt={getLocalizedText(offer.title, locale)}
                  className="max-h-44 object-contain"
                />
              </div>
            )}
            <div className="flex flex-1 flex-col p-6">
              {offer.badge && (
                <span className="w-fit rounded-full bg-[#0b1221] px-3 py-0.5 text-xs font-semibold text-[#d49b35]">
                  {getLocalizedText(offer.badge, locale)}
                </span>
              )}
              <h2 className="mt-3 text-xl font-bold text-slate-900">
                {getLocalizedText(offer.title, locale)}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {getLocalizedText(offer.description, locale)}
              </p>
              <div className="mt-auto pt-5">
                <Link
                  href={`/${locale}${ROUTES.CALCULATOR}`}
                  className="inline-flex rounded-xl bg-[#0b1221] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  {t(dict, I18N_KEYS.OFFERS.APPLY_OFFER)}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
