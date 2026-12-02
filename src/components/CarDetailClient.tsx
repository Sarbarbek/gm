"use client";

import Link from "next/link";
import { useState } from "react";
import { Calculator, ChevronDown, ChevronUp, Check } from "lucide-react";
import { APP_CONFIG } from "@/constants/app";
import { I18N_KEYS, type Locale } from "@/constants/i18n";
import { ROUTES } from "@/constants/routes";
import { t, type Dictionary } from "@/lib/i18n";
import { formatCurrency } from "@/lib/credit";
import type { CarDTO } from "@/lib/cars-repository";
import { LeadForm } from "@/components/LeadForm";

interface CarDetailClientProps {
  car: CarDTO;
  locale: Locale;
  dict: Dictionary;
}

export function CarDetailClient({ car, locale, dict }: CarDetailClientProps) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [openSpecIdx, setOpenSpecIdx] = useState<number | null>(0);
  const activeColor = car.colors[selectedColorIdx];
  const currency = t(dict, I18N_KEYS.COMMON.CURRENCY);

  const displayImage =
    activeColor?.imageUrl ||
    car.thumbnailImg ||
    car.heroDesktopImg ||
    APP_CONFIG.DEFAULT_CAR_IMAGE;

  const categories = car.specifications?.categories ?? [];
  const trimNames = car.specifications?.trims ?? [];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero / Configurator */}
      <section className="bg-gradient-to-b from-[#0b1221] to-slate-900 py-12 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <span className="inline-block rounded-full bg-[#d49b35]/20 px-3 py-1 text-xs font-semibold text-[#d49b35]">
              {car.category}
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {car.name}
            </h1>
            {car.startingPrice > 0 && (
              <p className="text-2xl font-bold text-[#d49b35]">
                {formatCurrency(car.startingPrice, currency)} {t(dict, I18N_KEYS.COMMON.FROM_PRICE)}
              </p>
            )}

            {car.keySpecs.length > 0 && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                {car.keySpecs.map((spec, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-700 bg-slate-800/60 p-3"
                  >
                    <p className="text-xs text-slate-400">{spec.label}</p>
                    <p className="mt-1 text-sm font-bold text-white">{spec.value}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/${locale}${ROUTES.CALCULATOR}?car=${car.slug}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#d49b35] px-5 py-3 text-sm font-bold text-[#0b1221] hover:bg-[#e5ad47]"
              >
                <Calculator className="h-4 w-4" />
                {t(dict, I18N_KEYS.MODELS.CALCULATE_CREDIT)}
              </Link>
              <a
                href="#lead-section"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {t(dict, I18N_KEYS.MODELS.BOOK_TEST_DRIVE)}
              </a>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="flex h-72 items-center justify-center rounded-2xl bg-white/5 p-6 sm:h-96">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayImage}
                alt={activeColor ? `${car.name} - ${activeColor.name}` : car.name}
                className="max-h-full w-full object-contain"
              />
            </div>

            {car.colors.length > 0 && (
              <div className="flex flex-col items-center gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {t(dict, I18N_KEYS.MODELS.SELECT_COLOR)}: {activeColor?.name}
                </p>
                <div className="flex flex-wrap justify-center gap-2.5">
                  {car.colors.map((col, idx) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setSelectedColorIdx(idx)}
                      title={col.name}
                      aria-label={col.name}
                      className={`h-8 w-8 rounded-full border-2 transition-transform ${
                        idx === selectedColorIdx
                          ? "scale-110 border-[#d49b35] ring-2 ring-[#d49b35]/50"
                          : "border-white/40 hover:scale-105"
                      }`}
                      style={{ backgroundColor: col.hex || "#ccc" }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trims */}
      {car.trims.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {t(dict, I18N_KEYS.MODELS.TRIMS_TITLE)}
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {car.trims.map((tr) => (
              <div
                key={tr.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                {tr.imageUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={tr.imageUrl}
                    alt={tr.name}
                    className="mb-4 h-36 w-full object-contain"
                    loading="lazy"
                  />
                )}
                <h3 className="text-lg font-bold text-slate-900">{tr.name}</h3>
                {tr.oldPrice && tr.oldPrice > tr.price && (
                  <p className="mt-1 text-xs text-slate-400 line-through">
                    {formatCurrency(tr.oldPrice, currency)}
                  </p>
                )}
                <p className="mt-0.5 text-lg font-extrabold text-[#b37e1e]">
                  {tr.price > 0 ? formatCurrency(tr.price, currency) : tr.priceText}
                </p>

                {tr.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                    {tr.highlights.slice(0, 8).map((h, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b37e1e]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Specifications Table */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {t(dict, I18N_KEYS.MODELS.SPECS_TITLE)}
          </h2>
          <div className="mt-6 space-y-3">
            {categories.map((cat, idx) => {
              const isOpen = openSpecIdx === idx;
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenSpecIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between bg-slate-50 px-5 py-4 text-left text-sm font-bold text-slate-900 hover:bg-slate-100"
                  >
                    <span>{cat.category}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-500" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        {trimNames.length > 0 && (
                          <thead className="border-b border-slate-200 bg-slate-50/60 text-xs uppercase text-slate-500">
                            <tr>
                              <th className="px-5 py-3">{t(dict, I18N_KEYS.MODELS.SPECS_TITLE)}</th>
                              {trimNames.map((tn) => (
                                <th key={tn} className="px-4 py-3 text-center">
                                  {tn}
                                </th>
                              ))}
                            </tr>
                          </thead>
                        )}
                        <tbody className="divide-y divide-slate-100">
                          {cat.specs.map((sp, sIdx) => (
                            <tr key={sIdx} className="hover:bg-slate-50/70">
                              <td className="px-5 py-3 font-medium text-slate-700">
                                {sp.name}
                              </td>
                              {trimNames.length > 0 ? (
                                trimNames.map((tn) => (
                                  <td
                                    key={tn}
                                    className="px-4 py-3 text-center font-semibold text-slate-900"
                                  >
                                    {sp.values?.[tn] ?? "—"}
                                  </td>
                                ))
                              ) : (
                                <td className="px-4 py-3 text-slate-900">{sp.value ?? "—"}</td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Exterior & Interior */}
      {(car.exterior?.features?.length || car.interior?.features?.length) && (
        <section className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6">
          {[
            { label: t(dict, I18N_KEYS.MODELS.EXTERIOR_TITLE), sec: car.exterior },
            { label: t(dict, I18N_KEYS.MODELS.INTERIOR_TITLE), sec: car.interior },
          ]
            .filter((x) => x.sec && x.sec.features && x.sec.features.length > 0)
            .map((block, bIdx) => (
              <div key={bIdx}>
                <h2 className="text-2xl font-bold text-slate-900">
                  {block.sec?.title || block.label}
                </h2>
                {block.sec?.intro && (
                  <p className="mt-2 max-w-3xl text-sm text-slate-600">{block.sec.intro}</p>
                )}
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {block.sec?.features?.map((f, fIdx) => (
                    <div
                      key={fIdx}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >
                      {f.image?.local_path && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={f.image.local_path}
                          alt={f.title}
                          className="h-44 w-full object-cover"
                          loading="lazy"
                        />
                      )}
                      <div className="p-4">
                        <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                        {f.description && (
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                            {f.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </section>
      )}

      {/* Gallery */}
      {car.gallery.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">
            {t(dict, I18N_KEYS.MODELS.GALLERY_TITLE)}
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {car.gallery.map((g, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={g.url}
                  alt={`${car.name} ${idx + 1}`}
                  className="h-56 w-full object-cover"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Lead Form */}
      <section id="lead-section" className="mx-auto max-w-3xl px-4 sm:px-6">
        <LeadForm
          dict={dict}
          defaultCarName={car.name}
          defaultCarId={car.id}
          defaultType="TEST_DRIVE"
        />
      </section>
    </div>
  );
}
