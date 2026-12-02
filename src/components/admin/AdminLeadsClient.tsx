"use client";

import { useState } from "react";
import { I18N_KEYS } from "@/constants/i18n";
import { API_ROUTES } from "@/constants/routes";
import { t, type Dictionary } from "@/lib/i18n";

export interface LeadItem {
  id: string;
  carName: string | null;
  type: string;
  fullName: string;
  phone: string;
  region: string;
  comment: string | null;
  status: "NEW" | "IN_PROGRESS" | "CLOSED";
  createdAt: string;
}

interface AdminLeadsClientProps {
  initialLeads: LeadItem[];
  dict: Dictionary;
}

export function AdminLeadsClient({ initialLeads, dict }: AdminLeadsClientProps) {
  const [leads, setLeads] = useState(initialLeads);
  const [filter, setFilter] = useState<"ALL" | "NEW" | "IN_PROGRESS" | "CLOSED">("ALL");

  const filtered = filter === "ALL" ? leads : leads.filter((l) => l.status === filter);

  async function updateStatus(id: string, status: LeadItem["status"]) {
    const res = await fetch(API_ROUTES.ADMIN_LEAD_BY_ID(id), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">{t(dict, I18N_KEYS.ADMIN.LEADS)}</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">{t(dict, I18N_KEYS.COMMON.ALL)}</option>
          <option value="NEW">{t(dict, I18N_KEYS.ADMIN.STATUS_NEW)}</option>
          <option value="IN_PROGRESS">{t(dict, I18N_KEYS.ADMIN.STATUS_IN_PROGRESS)}</option>
          <option value="CLOSED">{t(dict, I18N_KEYS.ADMIN.STATUS_CLOSED)}</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          {t(dict, I18N_KEYS.COMMON.EMPTY_STATE)}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">{t(dict, I18N_KEYS.LEAD_FORM.FULL_NAME)}</th>
                <th className="px-4 py-3">{t(dict, I18N_KEYS.LEAD_FORM.PHONE)}</th>
                <th className="px-4 py-3">{t(dict, I18N_KEYS.LEAD_FORM.CAR_LABEL)}</th>
                <th className="px-4 py-3">{t(dict, I18N_KEYS.LEAD_FORM.REGION)}</th>
                <th className="px-4 py-3">{t(dict, I18N_KEYS.LEAD_FORM.TYPE_LABEL)}</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{lead.fullName}</td>
                  <td className="px-4 py-3 text-slate-700">{lead.phone}</td>
                  <td className="px-4 py-3 text-slate-700">{lead.carName || "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{lead.region}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-600">{lead.type}</td>
                  <td className="px-4 py-3">
                    <select
                      value={lead.status}
                      onChange={(e) => updateStatus(lead.id, e.target.value as LeadItem["status"])}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                    >
                      <option value="NEW">{t(dict, I18N_KEYS.ADMIN.STATUS_NEW)}</option>
                      <option value="IN_PROGRESS">{t(dict, I18N_KEYS.ADMIN.STATUS_IN_PROGRESS)}</option>
                      <option value="CLOSED">{t(dict, I18N_KEYS.ADMIN.STATUS_CLOSED)}</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
