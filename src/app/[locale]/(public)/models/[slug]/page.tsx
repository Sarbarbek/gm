import { notFound } from "next/navigation";
import { getDictionary, resolveLocale } from "@/lib/i18n";
import { getCarBySlug } from "@/lib/cars-repository";
import { CarDetailClient } from "@/components/CarDetailClient";

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const car = await getCarBySlug(slug);

  if (!car) {
    notFound();
  }

  return <CarDetailClient car={car} locale={locale} dict={dict} />;
}
