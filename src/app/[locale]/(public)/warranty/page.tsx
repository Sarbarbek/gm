import { ShieldCheck, Wrench, PackageCheck } from "lucide-react";
import { I18N_KEYS } from "@/constants/i18n";
import { getDictionary, resolveLocale, t } from "@/lib/i18n";

export default async function WarrantyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);

  const cards = [
    {
      icon: ShieldCheck,
      title: t(dict, I18N_KEYS.WARRANTY.COVERAGE_TITLE),
      desc: t(dict, I18N_KEYS.WARRANTY.COVERAGE_DESC),
    },
    {
      icon: Wrench,
      title: t(dict, I18N_KEYS.WARRANTY.SERVICE_TITLE),
      desc: t(dict, I18N_KEYS.WARRANTY.SERVICE_DESC),
    },
    {
      icon: PackageCheck,
      title: t(dict, I18N_KEYS.WARRANTY.PARTS_TITLE),
      desc: t(dict, I18N_KEYS.WARRANTY.PARTS_DESC),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold text-slate-900">
        {t(dict, I18N_KEYS.WARRANTY.TITLE)}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {t(dict, I18N_KEYS.WARRANTY.SUBTITLE)}
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <Icon className="h-8 w-8 text-[#b37e1e]" />
              <h2 className="mt-4 text-lg font-bold text-slate-900">{c.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{c.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
