"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { I18N_KEYS, type Locale } from "@/constants/i18n";
import { t, type Dictionary } from "@/lib/i18n";
import type { CarDTO } from "@/lib/cars-repository";
import { CarCard } from "@/components/CarCard";

interface CatalogClientProps {
  cars: CarDTO[];
  locale: Locale;
  dict: Dictionary;
  initialCategory?: string;
}

export function CatalogClient({
  cars,
  locale,
  dict,
  initialCategory = "ALL",
}: CatalogClientProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory || "ALL");
  const [sort, setSort] = useState<"default" | "asc" | "desc">("default");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = cars.filter((c) => {
      const matchCategory = category === "ALL" || c.category === category;
      const matchQuery = !q || c.name.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });

    if (sort === "asc") {
      list = [...list].sort((a, b) => (a.startingPrice || Infinity) - (b.startingPrice || Infinity));
    } else if (sort === "desc") {
      list = [...list].sort((a, b) => b.startingPrice - a.startingPrice);
    }
    return list;
  }, [cars, query, category, sort]);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(dict, I18N_KEYS.MODELS.SEARCH_PLACEHOLDER)}
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label={t(dict, I18N_KEYS.MODELS.FILTER_CATEGORY)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
        >
          <option value="ALL">{t(dict, I18N_KEYS.COMMON.ALL)}</option>
          <option value="SUV">{t(dict, I18N_KEYS.CATEGORIES.SUV)}</option>
          <option value="CARS-SEDAN">{t(dict, I18N_KEYS.CATEGORIES.CARS_SEDAN)}</option>
          <option value="LCV">{t(dict, I18N_KEYS.CATEGORIES.LCV)}</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          aria-label={t(dict, I18N_KEYS.MODELS.SORT_BY)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
        >
          <option value="default">{t(dict, I18N_KEYS.MODELS.SORT_DEFAULT)}</option>
          <option value="asc">{t(dict, I18N_KEYS.MODELS.SORT_PRICE_ASC)}</option>
          <option value="desc">{t(dict, I18N_KEYS.MODELS.SORT_PRICE_DESC)}</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          {t(dict, I18N_KEYS.MODELS.NO_MODELS_FOUND)}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((car) => (
            <CarCard key={car.slug} car={car} locale={locale} dict={dict} />
          ))}
        </div>
      )}
    </div>
  );
}
