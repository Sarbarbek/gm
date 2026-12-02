import { prisma } from "@/lib/prisma";
import { getDictionary, resolveLocale } from "@/lib/i18n";
import { AdminLeadsClient, type LeadItem } from "@/components/admin/AdminLeadsClient";

export default async function AdminLeadsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);

  let leads: LeadItem[] = [];
  if (process.env.DATABASE_URL) {
    try {
      const rows = await prisma.lead.findMany({
        orderBy: { createdAt: "desc" },
        take: 200,
      });
      leads = rows.map((r) => ({
        id: r.id,
        carName: r.carName,
        type: r.type,
        fullName: r.fullName,
        phone: r.phone,
        region: r.region,
        comment: r.comment,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
      }));
    } catch {
      // ignore if DB not yet initialized
    }
  }

  return <AdminLeadsClient initialLeads={leads} dict={dict} />;
}
