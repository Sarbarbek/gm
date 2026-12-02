import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { getDictionary, resolveLocale } from "@/lib/i18n";
import { ROUTES } from "@/constants/routes";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function ProtectedAdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const session = await getServerSession();

  if (!session) {
    redirect(`/${locale}${ROUTES.ADMIN_LOGIN}`);
  }

  const dict = getDictionary(locale);

  return (
    <AdminShell locale={locale} dict={dict} session={session}>
      {children}
    </AdminShell>
  );
}
