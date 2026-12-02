"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { I18N_KEYS } from "@/constants/i18n";
import { API_ROUTES } from "@/constants/routes";
import { t, type Dictionary } from "@/lib/i18n";
import { formatCurrency } from "@/lib/credit";
import type { CarDTO } from "@/lib/cars-repository";

interface AdminCarsClientProps {
  initialCars: CarDTO[];
  dict: Dictionary;
}

export function AdminCarsClient({ initialCars, dict }: AdminCarsClientProps) {
  const [cars, setCars] = useState(initialCars);
  const [showCreate, setShowCreate] = useState(false);
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<"SUV" | "CARS_SEDAN" | "LCV">("SUV");
  const [startingPrice, setStartingPrice] = useState(0);
  const [error, setError] = useState("");
  const currency = t(dict, I18N_KEYS.COMMON.CURRENCY);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch(API_ROUTES.ADMIN_CARS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, name, category, startingPrice, isPublished: true }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error || t(dict, I18N_KEYS.COMMON.ERROR_GENERIC));
      return;
    }
    const refreshed = await fetch(API_ROUTES.ADMIN_CARS).then((r) => r.json());
    if (refreshed.cars) setCars(refreshed.cars);
    setShowCreate(false);
    setSlug("");
    setName("");
    setStartingPrice(0);
  }

  async function togglePublish(car: CarDTO) {
    const res = await fetch(API_ROUTES.ADMIN_CAR_BY_ID(car.id), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !car.isPublished }),
    });
    if (res.ok) {
      setCars((prev) =>
        prev.map((c) => (c.id === car.id ? { ...c, isPublished: !c.isPublished } : c))
      );
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(API_ROUTES.ADMIN_CAR_BY_ID(id), { method: "DELETE" });
    if (res.ok) {
      setCars((prev) => prev.filter((c) => c.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">{t(dict, I18N_KEYS.ADMIN.CARS)}</h1>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0b1221] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4 text-[#d49b35]" />
          {t(dict, I18N_KEYS.ADMIN.ADD_CAR)}
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            placeholder="slug (e.g. monza)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Chevrolet Monza"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as typeof category)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="SUV">SUV</option>
            <option value="CARS_SEDAN">CARS-SEDAN</option>
            <option value="LCV">LCV</option>
          </select>
          <input
            type="number"
            min={0}
            value={startingPrice}
            onChange={(e) => setStartingPrice(Number(e.target.value))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {error && <p className="text-xs text-rose-600 sm:col-span-4">{error}</p>}
          <div className="flex gap-2 sm:col-span-4">
            <button
              type="submit"
              className="rounded-lg bg-[#d49b35] px-4 py-2 text-sm font-semibold text-[#0b1221]"
            >
              {t(dict, I18N_KEYS.COMMON.SAVE)}
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
            >
              {t(dict, I18N_KEYS.COMMON.CANCEL)}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">{t(dict, I18N_KEYS.ADMIN.CARS)}</th>
              <th className="px-4 py-3">{t(dict, I18N_KEYS.MODELS.FILTER_CATEGORY)}</th>
              <th className="px-4 py-3">{t(dict, I18N_KEYS.COMPARE.STARTING_PRICE)}</th>
              <th className="px-4 py-3">{t(dict, I18N_KEYS.ADMIN.PUBLISHED)}</th>
              <th className="px-4 py-3 text-right">{t(dict, I18N_KEYS.COMMON.DELETE)}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cars.map((car) => (
              <tr key={car.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 font-semibold text-slate-900">{car.name}</td>
                <td className="px-4 py-3 text-slate-600">{car.category}</td>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {car.startingPrice > 0 ? formatCurrency(car.startingPrice, currency) : "—"}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => togglePublish(car)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      car.isPublished
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {car.isPublished
                      ? t(dict, I18N_KEYS.ADMIN.PUBLISHED)
                      : t(dict, I18N_KEYS.ADMIN.DRAFT)}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(car.id)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    aria-label={t(dict, I18N_KEYS.COMMON.DELETE)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
