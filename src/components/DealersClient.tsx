"use client";

import { useState } from "react";
import { MapPin, Phone, Clock, Wrench } from "lucide-react";
import { I18N_KEYS, type Locale } from "@/constants/i18n";
import { getLocalizedText, t, type Dictionary } from "@/lib/i18n";
import type { DealerDTO } from "@/lib/content-repository";

interface DealersClientProps {
  dealers: DealerDTO[];
  locale: Locale;
  dict: Dictionary;
}

export function DealersClient({ dealers, locale, dict }: DealersClientProps) {
  const regions = Array.from(new Set(dealers.map((d) => d.region)));
  const [selectedRegion, setSelectedRegion] = useState("ALL");

  const filtered =
    selectedRegion === "ALL"
      ? dealers
      : dealers.filter((d) => d.region === selectedRegion);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-semibold text-slate-700">
          {t(dict, I18N_KEYS.DEALERS.FILTER_REGION)}:
        </label>
        <select
          value={selectedRegion}
          onChange={(e) => setSelectedRegion(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          <option value="ALL">{t(dict, I18N_KEYS.COMMON.ALL)}</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {filtered.map((d) => (
          <div
            key={d.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {d.region}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {getLocalizedText(d.name, locale)}
                </h3>
              </div>
              {d.isServiceCenter && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-[#b37e1e]">
                  <Wrench className="h-3 w-3" />
                  {t(dict, I18N_KEYS.DEALERS.SERVICE_CENTER)}
                </span>
              )}
            </div>

            <dl className="mt-4 space-y-2.5 text-sm text-slate-600">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#b37e1e]" />
                <span>{getLocalizedText(d.address, locale)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#b37e1e]" />
                <span className="font-semibold text-slate-900">{d.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#b37e1e]" />
                <span>{getLocalizedText(d.workingHours, locale)}</span>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
