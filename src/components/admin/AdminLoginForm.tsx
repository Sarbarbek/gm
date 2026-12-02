"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle } from "lucide-react";
import { I18N_KEYS, type Locale } from "@/constants/i18n";
import { API_ROUTES, ROUTES } from "@/constants/routes";
import { t, type Dictionary } from "@/lib/i18n";

interface AdminLoginFormProps {
  locale: Locale;
  dict: Dictionary;
}

export function AdminLoginForm({ locale, dict }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(API_ROUTES.AUTH_LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t(dict, I18N_KEYS.COMMON.ERROR_GENERIC));
        return;
      }
      router.push(`/${locale}${ROUTES.ADMIN}`);
      router.refresh();
    } catch {
      setError(t(dict, I18N_KEYS.COMMON.ERROR_GENERIC));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b1221] text-[#d49b35]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {t(dict, I18N_KEYS.ADMIN.LOGIN_TITLE)}
            </h1>
            <p className="text-xs text-slate-500">
              {t(dict, I18N_KEYS.ADMIN.LOGIN_SUBTITLE)}
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            {t(dict, I18N_KEYS.ADMIN.EMAIL)}
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            {t(dict, I18N_KEYS.ADMIN.PASSWORD)}
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#d49b35] focus:outline-none"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#0b1221] px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {loading ? t(dict, I18N_KEYS.COMMON.LOADING) : t(dict, I18N_KEYS.ADMIN.LOGIN_BTN)}
        </button>
      </form>
    </div>
  );
}
