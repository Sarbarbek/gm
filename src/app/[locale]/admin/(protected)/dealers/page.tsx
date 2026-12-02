import { I18N_KEYS } from "@/constants/i18n";
import { getDictionary, getLocalizedText, resolveLocale, t } from "@/lib/i18n";
import { getActiveDealers } from "@/lib/content-repository";

export default async function AdminDealersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const dealers = await getActiveDealers();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t(dict, I18N_KEYS.ADMIN.DEALERS)}</h1>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">{t(dict, I18N_KEYS.ADMIN.DEALERS)}</th>
              <th className="px-4 py-3">{t(dict, I18N_KEYS.DEALERS.FILTER_REGION)}</th>
              <th className="px-4 py-3">{t(dict, I18N_KEYS.DEALERS.PHONE)}</th>
              <th className="px-4 py-3">{t(dict, I18N_KEYS.DEALERS.ADDRESS)}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {dealers.map((d) => (
              <tr key={d.id}>
                <td className="px-5 py-3 font-semibold text-slate-900">
                  {getLocalizedText(d.name, locale)}
                </td>
                <td className="px-4 py-3 text-slate-600">{d.region}</td>
                <td className="px-4 py-3 text-slate-700">{d.phone}</td>
                <td className="px-4 py-3 text-slate-600">
                  {getLocalizedText(d.address, locale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
