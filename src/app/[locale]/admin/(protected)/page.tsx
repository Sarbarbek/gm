import { I18N_KEYS } from "@/constants/i18n";
import { getDictionary, resolveLocale, t } from "@/lib/i18n";
import { getAllCars } from "@/lib/cars-repository";
import { getActiveDealers } from "@/lib/content-repository";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);

  const cars = await getAllCars(false);
  const dealers = await getActiveDealers();

  let totalLeads = 0;
  let newLeads = 0;
  if (process.env.DATABASE_URL) {
    try {
      [totalLeads, newLeads] = await Promise.all([
        prisma.lead.count(),
        prisma.lead.count({ where: { status: "NEW" } }),
      ]);
    } catch {
      // ignore if DB not yet initialized
    }
  }

  const cards = [
    { label: t(dict, I18N_KEYS.ADMIN.TOTAL_CARS), value: cars.length },
    { label: t(dict, I18N_KEYS.ADMIN.TOTAL_LEADS), value: totalLeads },
    { label: t(dict, I18N_KEYS.ADMIN.NEW_LEADS), value: newLeads },
    { label: t(dict, I18N_KEYS.ADMIN.TOTAL_DEALERS), value: dealers.length },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">
        {t(dict, I18N_KEYS.ADMIN.DASHBOARD)}
      </h1>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-slate-500">{c.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
