"use client";

import { useState } from "react";
import { APP_CONFIG } from "@/constants/app";
import { I18N_KEYS } from "@/constants/i18n";
import { t, type Dictionary } from "@/lib/i18n";
import { formatCurrency } from "@/lib/credit";
import type { CarDTO } from "@/lib/cars-repository";

interface CompareClientProps {
  cars: CarDTO[];
  dict: Dictionary;
}

export function CompareClient({ cars, dict }: CompareClientProps) {
  const [slugs, setSlugs] = useState<[string, string, string]>([
    cars[0]?.slug ?? "",
    cars[1]?.slug ?? "",
    "",
  ]);
  const currency = t(dict, I18N_KEYS.COMMON.CURRENCY);

  const selected = slugs.map((s) => cars.find((c) => c.slug === s) ?? null);
  const activeCars = selected.filter((c): c is CarDTO => c !== null);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          t(dict, I18N_KEYS.COMPARE.SELECT_CAR_1),
          t(dict, I18N_KEYS.COMPARE.SELECT_CAR_2),
          t(dict, I18N_KEYS.COMPARE.SELECT_CAR_3),
        ].map((label, idx) => (
          <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4">
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
              {label}
            </label>
            <select
              value={slugs[idx]}
              onChange={(e) => {
                const next = [...slugs] as [string, string, string];
                next[idx] = e.target.value;
                setSlugs(next);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">—</option>
              {cars.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {activeCars.length < 2 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          {t(dict, I18N_KEYS.COMPARE.SELECT_PROMPT)}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="w-48 px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  {t(dict, I18N_KEYS.COMPARE.KEY_SPECS)}
                </th>
                {activeCars.map((c) => (
                  <th key={c.slug} className="px-5 py-4 text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.thumbnailImg || APP_CONFIG.DEFAULT_CAR_IMAGE}
                      alt={c.name}
                      className="mx-auto mb-2 h-24 w-40 object-contain"
                    />
                    <p className="text-base font-bold text-slate-900">{c.name}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-700">
                  {t(dict, I18N_KEYS.COMPARE.STARTING_PRICE)}
                </td>
                {activeCars.map((c) => (
                  <td key={c.slug} className="px-5 py-3.5 text-center font-bold text-[#b37e1e]">
                    {c.startingPrice > 0 ? formatCurrency(c.startingPrice, currency) : "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-700">
                  {t(dict, I18N_KEYS.COMPARE.COLORS)}
                </td>
                {activeCars.map((c) => (
                  <td key={c.slug} className="px-5 py-3.5 text-center font-medium">
                    {c.colors.length}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-700">
                  {t(dict, I18N_KEYS.COMPARE.TRIMS)}
                </td>
                {activeCars.map((c) => (
                  <td key={c.slug} className="px-5 py-3.5 text-center font-medium">
                    {c.trims.length}
                  </td>
                ))}
              </tr>
              {[0, 1, 2, 3].map((specIdx) => {
                const label = activeCars.find((c) => c.keySpecs[specIdx])?.keySpecs[specIdx]?.label;
                if (!label) return null;
                return (
                  <tr key={specIdx}>
                    <td className="px-5 py-3.5 font-semibold text-slate-700">{label}</td>
                    {activeCars.map((c) => (
                      <td key={c.slug} className="px-5 py-3.5 text-center text-slate-800">
                        {c.keySpecs[specIdx]?.value ?? "—"}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
