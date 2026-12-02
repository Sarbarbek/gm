import { getDictionary, resolveLocale } from "@/lib/i18n";
import { getAllCars } from "@/lib/cars-repository";
import { AdminCarsClient } from "@/components/admin/AdminCarsClient";

export default async function AdminCarsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const cars = await getAllCars(false);

  return <AdminCarsClient initialCars={cars} dict={dict} />;
}
