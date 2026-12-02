import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { I18N_KEYS } from "@/constants/i18n";
import { ROUTES } from "@/constants/routes";
import { getDictionary, resolveLocale, t } from "@/lib/i18n";

export default async function AdminUsersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const session = await getServerSession();

  if (!session || session.role !== "SUPER_ADMIN") {
    redirect(`/${locale}${ROUTES.ADMIN}`);
  }

  const dict = getDictionary(locale);
  let users: Array<{ id: string; email: string; fullName: string; role: string; isActive: boolean }> = [];
  if (process.env.DATABASE_URL) {
    try {
      users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: { id: true, email: true, fullName: true, role: true, isActive: true },
      });
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t(dict, I18N_KEYS.ADMIN.USERS)}</h1>
      {users.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          {t(dict, I18N_KEYS.COMMON.EMPTY_STATE)}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">{t(dict, I18N_KEYS.LEAD_FORM.FULL_NAME)}</th>
                <th className="px-4 py-3">{t(dict, I18N_KEYS.ADMIN.EMAIL)}</th>
                <th className="px-4 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3 font-semibold text-slate-900">{u.fullName}</td>
                  <td className="px-4 py-3 text-slate-700">{u.email}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-[#b37e1e]">{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
