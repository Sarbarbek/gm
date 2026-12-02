import { I18N_KEYS } from "@/constants/i18n";
import { getDictionary, resolveLocale, t } from "@/lib/i18n";

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);

  const items = [
    { q: t(dict, I18N_KEYS.FAQ.Q1), a: t(dict, I18N_KEYS.FAQ.A1) },
    { q: t(dict, I18N_KEYS.FAQ.Q2), a: t(dict, I18N_KEYS.FAQ.A2) },
    { q: t(dict, I18N_KEYS.FAQ.Q3), a: t(dict, I18N_KEYS.FAQ.A3) },
    { q: t(dict, I18N_KEYS.FAQ.Q4), a: t(dict, I18N_KEYS.FAQ.A4) },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold text-slate-900">
        {t(dict, I18N_KEYS.FAQ.TITLE)}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {t(dict, I18N_KEYS.FAQ.SUBTITLE)}
      </p>

      <div className="mt-8 space-y-4">
        {items.map((item, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
