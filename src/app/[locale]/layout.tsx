import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n";
import { SUPPORTED_LOCALES } from "@/constants/i18n";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }
  return <>{children}</>;
}
