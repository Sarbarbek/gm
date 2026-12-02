"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { APP_CONFIG } from "@/constants/app";
import { I18N_KEYS } from "@/constants/i18n";
import { t, type Dictionary } from "@/lib/i18n";
import { calculateCredit, formatCurrency } from "@/lib/credit";
import type { CarDTO } from "@/lib/cars-repository";
import { LeadForm } from "@/components/LeadForm";

interface CreditCalculatorWidgetProps {
  cars: CarDTO[];
  dict: Dictionary;
  initialCarSlug?: string;
}

export function CreditCalculatorWidget({
  cars,
  dict,
  initialCarSlug,
}: CreditCalculatorWidgetProps) {
  const initialCar =
    cars.find((c) => c.slug === initialCarSlug) ??
    cars.find((c) => c.startingPrice > 0) ??
    cars[0];

  const [selectedSlug, setSelectedSlug] = useState(initialCar?.slug ?? "");
  const activeCar = cars.find((c) => c.slug === selectedSlug) ?? initialCar;

  const [selectedTrimIdx, setSelectedTrimIdx] = useState(0);
  const activeTrim = activeCar?.trims[selectedTrimIdx];

  const [customPrice, setCustomPrice] = useState<number>(
    activeTrim?.price || activeCar?.startingPrice || 200_000_000
  );
  const [downPercent, setDownPercent] = useState<number>(APP_CONFIG.DEFAULT_DOWN_PAYMENT_PERCENT);
  const [termMonths, setTermMonths] = useState<number>(APP_CONFIG.DEFAULT_LOAN_TERM_MONTHS);
  const [interestRate, setInterestRate] = useState<number>(APP_CONFIG.DEFAULT_INTEREST_RATE);
  const [showLeadModal, setShowLeadModal] = useState(false);

  const handleCarChange = (slug: string) => {
    setSelectedSlug(slug);
    setSelectedTrimIdx(0);
    const found = cars.find((c) => c.slug === slug);
    const p = found?.trims[0]?.price || found?.startingPrice || 200_000_000;
    setCustomPrice(p);
  };

  const handleTrimChange = (idx: number) => {
    setSelectedTrimIdx(idx);
    const p = activeCar?.trims[idx]?.price || activeCar?.startingPrice || customPrice;
    if (p > 0) setCustomPrice(p);
  };

  const result = useMemo(
    () =>
      calculateCredit({
        carPrice: customPrice,
        downPaymentPercent: downPercent,
        loanTermMonths: termMonths,
        annualInterestRate: interestRate,
      }),
    [customPrice, downPercent, termMonths, interestRate]
  );

  const currency = t(dict, I18N_KEYS.COMMON.CURRENCY);

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                {t(dict, I18N_KEYS.CALCULATOR.SELECT_CAR)}
              </label>
              <select
                value={selectedSlug}
                onChange={(e) => handleCarChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
              >
                {cars.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {activeCar && activeCar.trims.length > 0 && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {t(dict, I18N_KEYS.CALCULATOR.SELECT_TRIM)}
                </label>
                <select
                  value={selectedTrimIdx}
                  onChange={(e) => handleTrimChange(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
                >
                  {activeCar.trims.map((tr, i) => (
                    <option key={tr.id} value={i}>
                      {tr.name} {tr.price > 0 ? `(${formatCurrency(tr.price, currency)})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              {t(dict, I18N_KEYS.CALCULATOR.CAR_PRICE)} ({currency})
            </label>
            <input
              type="number"
              min={10_000_000}
              step={1_000_000}
              value={customPrice}
              onChange={(e) => setCustomPrice(Number(e.target.value) || 0)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base font-semibold text-slate-900 focus:border-[#d49b35] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                {t(dict, I18N_KEYS.CALCULATOR.DOWN_PAYMENT_PERCENT)}: {downPercent}%
              </label>
              <span className="text-sm font-semibold text-slate-900">
                {formatCurrency(result.downPaymentAmount, currency)}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              step={5}
              value={downPercent}
              onChange={(e) => setDownPercent(Number(e.target.value))}
              className="w-full accent-[#d49b35]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              {t(dict, I18N_KEYS.CALCULATOR.LOAN_TERM_MONTHS)}
            </label>
            <div className="flex flex-wrap gap-2">
              {APP_CONFIG.CREDIT_TERM_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTermMonths(m)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    termMonths === m
                      ? "bg-[#0b1221] text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {m} {t(dict, I18N_KEYS.CALCULATOR.MONTHS_UNIT)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                {t(dict, I18N_KEYS.CALCULATOR.INTEREST_RATE)}: {interestRate}%
              </label>
            </div>
            <input
              type="range"
              min={0}
              max={36}
              step={1}
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="w-full accent-[#d49b35]"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-[#0b1221] p-6 text-white shadow-lg lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-[#d49b35]">
              <Calculator className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                {t(dict, I18N_KEYS.CALCULATOR.MONTHLY_PAYMENT)}
              </span>
            </div>
            <p className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {formatCurrency(result.monthlyPayment, currency)}
            </p>

            <dl className="mt-6 space-y-3 border-t border-slate-800 pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-400">{t(dict, I18N_KEYS.CALCULATOR.DOWN_PAYMENT_AMOUNT)}</dt>
                <dd className="font-semibold">{formatCurrency(result.downPaymentAmount, currency)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">{t(dict, I18N_KEYS.CALCULATOR.LOAN_AMOUNT)}</dt>
                <dd className="font-semibold">{formatCurrency(result.loanAmount, currency)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">{t(dict, I18N_KEYS.CALCULATOR.TOTAL_INTEREST)}</dt>
                <dd className="font-semibold">{formatCurrency(result.totalInterest, currency)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-3">
                <dt className="text-slate-300">{t(dict, I18N_KEYS.CALCULATOR.TOTAL_PAYMENT)}</dt>
                <dd className="font-bold text-[#d49b35]">{formatCurrency(result.totalPayment, currency)}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => setShowLeadModal((v) => !v)}
              className="w-full rounded-xl bg-[#d49b35] px-5 py-3 text-sm font-bold text-[#0b1221] transition-colors hover:bg-[#e5ad47]"
            >
              {t(dict, I18N_KEYS.CALCULATOR.APPLY_WITH_CALC)}
            </button>
            <p className="text-xs text-slate-400">{t(dict, I18N_KEYS.CALCULATOR.DISCLAIMER)}</p>
          </div>
        </div>
      </div>

      {showLeadModal && (
        <div className="mx-auto max-w-2xl">
          <LeadForm
            dict={dict}
            cars={cars.map((c) => ({ id: c.id, name: c.name }))}
            defaultCarName={activeCar?.name}
            defaultCarId={activeCar?.id}
            defaultType="CREDIT"
            defaultComment={`${t(dict, I18N_KEYS.CALCULATOR.MONTHLY_PAYMENT)}: ${formatCurrency(
              result.monthlyPayment,
              currency
            )} (${downPercent}%, ${termMonths} ${t(dict, I18N_KEYS.CALCULATOR.MONTHS_UNIT)})`}
          />
        </div>
      )}
    </div>
  );
}
