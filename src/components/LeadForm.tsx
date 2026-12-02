"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import { APP_CONFIG } from "@/constants/app";
import { I18N_KEYS } from "@/constants/i18n";
import { API_ROUTES } from "@/constants/routes";
import { t, type Dictionary } from "@/lib/i18n";

interface LeadFormProps {
  dict: Dictionary;
  cars?: Array<{ id: string; name: string }>;
  defaultCarName?: string;
  defaultCarId?: string;
  defaultType?: "TEST_DRIVE" | "CONSULTATION" | "CREDIT";
  defaultComment?: string;
}

export function LeadForm({
  dict,
  cars = [],
  defaultCarName = "",
  defaultCarId = "",
  defaultType = "TEST_DRIVE",
  defaultComment = "",
}: LeadFormProps) {
  const [type, setType] = useState<"TEST_DRIVE" | "CONSULTATION" | "CREDIT">(defaultType);
  const [carName, setCarName] = useState(defaultCarName);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [region, setRegion] = useState<string>(APP_CONFIG.REGIONS[0]);
  const [comment, setComment] = useState(defaultComment);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus("idle");

    try {
      const matchedCar = cars.find((c) => c.name === carName);
      const res = await fetch(API_ROUTES.LEADS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carId: matchedCar?.id || defaultCarId || null,
          carName: carName || null,
          type,
          fullName,
          phone,
          region,
          comment: comment || null,
        }),
      });
      if (!res.ok) {
        setStatus("error");
      } else {
        setStatus("success");
        setFullName("");
        setComment("");
      }
    } catch {
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-bold text-slate-900">{t(dict, I18N_KEYS.LEAD_FORM.TITLE)}</h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            {t(dict, I18N_KEYS.LEAD_FORM.TYPE_LABEL)}
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
          >
            <option value="TEST_DRIVE">{t(dict, I18N_KEYS.LEAD_FORM.TYPE_TEST_DRIVE)}</option>
            <option value="CONSULTATION">{t(dict, I18N_KEYS.LEAD_FORM.TYPE_CONSULTATION)}</option>
            <option value="CREDIT">{t(dict, I18N_KEYS.LEAD_FORM.TYPE_CREDIT)}</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            {t(dict, I18N_KEYS.LEAD_FORM.CAR_LABEL)}
          </label>
          {cars.length > 0 ? (
            <select
              value={carName}
              onChange={(e) => setCarName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
            >
              <option value="">—</option>
              {cars.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={carName}
              onChange={(e) => setCarName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
            />
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            {t(dict, I18N_KEYS.LEAD_FORM.FULL_NAME)}
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            {t(dict, I18N_KEYS.LEAD_FORM.PHONE)}
          </label>
          <input
            type="tel"
            required
            minLength={7}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
          {t(dict, I18N_KEYS.LEAD_FORM.REGION)}
        </label>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
        >
          {APP_CONFIG.REGIONS.map((reg) => (
            <option key={reg} value={reg}>
              {reg}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
          {t(dict, I18N_KEYS.LEAD_FORM.COMMENT)}
        </label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
        />
      </div>

      {status === "success" && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{t(dict, I18N_KEYS.LEAD_FORM.SUCCESS_MSG)}</span>
        </div>
      )}

      {status === "error" && (
        <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{t(dict, I18N_KEYS.LEAD_FORM.ERROR_MSG)}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b1221] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
      >
        <Send className="h-4 w-4 text-[#d49b35]" />
        {submitting ? t(dict, I18N_KEYS.COMMON.LOADING) : t(dict, I18N_KEYS.LEAD_FORM.SUBMIT_BTN)}
      </button>
    </form>
  );
}
