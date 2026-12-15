"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";

type InvoiceStatus = "draft" | "sent" | "paid" | "overdue";
type CurrencyCode = "USD" | "NGN" | "GBP" | "CAD";

interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
}

const CURRENCIES: CurrencyConfig[] = [
  { code: "USD", label: "USD ($)", symbol: "$" },
  { code: "NGN", label: "Naira (₦)", symbol: "₦" },
  { code: "GBP", label: "Pounds (£)", symbol: "£" },
  { code: "CAD", label: "CAD (CA$)", symbol: "CA$" },
];

interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  client: string;
  clientEmail?: string;
  project: string;
  amount: number;
  currency: CurrencyCode;
  dueDate: string;
  status: InvoiceStatus;
}

const STORAGE_KEY = "motion_studio_invoices_v1";

const DEFAULT_INVOICES: InvoiceItem[] = [
  {
    id: "inv_1",
    invoiceNumber: "INV-2026-014",
    client: "Dr Kaka",
    project: "Monthly Medical Video & Motion Retainer",
    amount: 4000,
    currency: "USD",
    dueDate: "2026-12-20",
    status: "sent",
  },
  {
    id: "inv_2",
    invoiceNumber: "INV-2026-013",
    client: "BUYSELL",
    project: "Commercial Storyboard & Motion Sprint",
    amount: 2500,
    currency: "USD",
    dueDate: "2026-12-05",
    status: "paid",
  },
];

const STATUS_BADGES: Record<InvoiceStatus, { label: string; cls: string }> = {
  draft: { label: "Draft", cls: "bg-zinc-800 text-zinc-300 border-white/10" },
  sent: { label: "Sent", cls: "bg-sky-500/15 text-sky-300 border-sky-500/30" },
  paid: { label: "Paid", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  overdue: { label: "Overdue", cls: "bg-rose-500/15 text-rose-300 border-rose-500/30" },
};

function getCurrencySymbol(code?: CurrencyCode): string {
  return CURRENCIES.find((c) => c.code === code)?.symbol || "$";
}

function formatAmount(amount: number, currency?: CurrencyCode): string {
  return `${getCurrencySymbol(currency)}${amount.toLocaleString()}`;
}

function summarizeByCurrency(items: InvoiceItem[]): string {
  if (items.length === 0) return "$0";
  const totals: Partial<Record<CurrencyCode, number>> = {};
  for (const inv of items) {
    const cur: CurrencyCode = inv.currency || "USD";
    totals[cur] = (totals[cur] || 0) + inv.amount;
  }
  const parts = CURRENCIES.filter((c) => (totals[c.code] || 0) > 0).map(
    (c) => `${c.symbol}${(totals[c.code] || 0).toLocaleString()}`
  );
  return parts.length > 0 ? parts.join(" · ") : "$0";
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceItem[]>(DEFAULT_INVOICES);
  const [client, setClient] = useState("Dr Kaka");
  const [clientEmail, setClientEmail] = useState("");
  const [project, setProject] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("2026-12-30");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Normalize legacy amountUsd -> amount + currency
          setInvoices(
            parsed.map((inv: any) => ({
              ...inv,
              amount: inv.amount ?? inv.amountUsd ?? 0,
              currency: inv.currency || "USD",
            }))
          );
        }
      }
    } catch {}
  }, []);

  const persist = (next: InvoiceItem[]) => {
    setInvoices(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!project.trim() || isNaN(numAmount) || numAmount <= 0) return;
    const nextNum = `INV-2026-${String(invoices.length + 13).padStart(3, "0")}`;
    persist([
      {
        id: `inv_${Date.now()}`,
        invoiceNumber: nextNum,
        client,
        clientEmail: clientEmail.trim() || undefined,
        project: project.trim(),
        amount: numAmount,
        currency,
        dueDate,
        status: "draft",
      },
      ...invoices,
    ]);
    setClientEmail("");
    setProject("");
    setAmount("");
  };

  const paidSummary = summarizeByCurrency(invoices.filter((i) => i.status === "paid"));
  const outstandingSummary = summarizeByCurrency(
    invoices.filter((i) => i.status === "sent" || i.status === "overdue")
  );
  const billedSummary = summarizeByCurrency(invoices);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="pb-5 border-b border-white/[0.07]">
        <h1 className="text-2xl font-bold text-white tracking-tight">Invoices</h1>
        <p className="text-xs text-zinc-400 mt-1">
          Client billing, retainers, and multi-currency payment tracking
        </p>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-4">
          <span className="text-[11px] font-medium text-zinc-400 block">Total Billed</span>
          <span className="text-xl sm:text-2xl font-bold text-white mt-1 block">
            {billedSummary}
          </span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-4">
          <span className="text-[11px] font-medium text-zinc-400 block">Collected (Paid)</span>
          <span className="text-xl sm:text-2xl font-bold text-emerald-400 mt-1 block">
            {paidSummary}
          </span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-4">
          <span className="text-[11px] font-medium text-zinc-400 block">Outstanding</span>
          <span className="text-xl sm:text-2xl font-bold text-amber-400 mt-1 block">
            {outstandingSummary}
          </span>
        </div>
      </div>

      {/* Quick Add Invoice */}
      <form
        onSubmit={handleAdd}
        className="p-3 rounded-2xl bg-[#0F1115] border border-white/[0.07] flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5"
      >
        <input
          type="text"
          value={client}
          onChange={(e) => setClient(e.target.value)}
          placeholder="Client..."
          className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] w-full lg:w-36"
        />
        <input
          type="email"
          value={clientEmail}
          onChange={(e) => setClientEmail(e.target.value)}
          placeholder="Client email..."
          className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none w-full lg:w-48"
        />
        <input
          type="text"
          value={project}
          onChange={(e) => setProject(e.target.value)}
          placeholder="Deliverable / Retainer description..."
          className="flex-1 bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none"
        />
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
          aria-label="Invoice currency"
          className="bg-[#14171E] text-zinc-200 text-xs rounded-xl px-3 py-2.5 border border-white/[0.06] focus:outline-none cursor-pointer"
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code} className="bg-[#111318]">
              {c.label}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={`Amount (${getCurrencySymbol(currency)})`}
          min="1"
          className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] w-full lg:w-32"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Due date"
          className="bg-[#14171E] text-zinc-300 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4FF00] hover:bg-[#c4ec00] text-black font-bold text-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Invoice</span>
        </button>
      </form>

      {/* Invoices Table */}
      <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/[0.06] text-[11px] text-zinc-500 uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Invoice</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Due Date</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {invoices.map((inv) => {
              const badge = STATUS_BADGES[inv.status];
              return (
                <tr key={inv.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-mono text-zinc-300">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{inv.client}</div>
                    {inv.clientEmail && (
                      <a
                        href={`mailto:${inv.clientEmail}`}
                        className="text-[11px] text-zinc-400 hover:text-[#D4FF00] transition-colors"
                      >
                        {inv.clientEmail}
                      </a>
                    )}
                  </td>
                  <td className="px-4 py-3 text-zinc-400">{inv.project}</td>
                  <td className="px-4 py-3 text-zinc-400 font-mono">{inv.dueDate}</td>
                  <td className="px-4 py-3 font-semibold text-white">
                    {formatAmount(inv.amount, inv.currency)}
                    <span className="ml-1.5 text-[10px] font-normal text-zinc-500">
                      {inv.currency}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={inv.status}
                      onChange={(e) =>
                        persist(
                          invoices.map((item) =>
                            item.id === inv.id
                              ? { ...item, status: e.target.value as InvoiceStatus }
                              : item
                          )
                        )
                      }
                      aria-label={`Status for ${inv.invoiceNumber}`}
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border focus:outline-none cursor-pointer ${badge.cls}`}
                    >
                      <option value="draft" className="bg-[#111318] text-zinc-200">Draft</option>
                      <option value="sent" className="bg-[#111318] text-zinc-200">Sent</option>
                      <option value="paid" className="bg-[#111318] text-zinc-200">Paid</option>
                      <option value="overdue" className="bg-[#111318] text-zinc-200">Overdue</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => persist(invoices.filter((i) => i.id !== inv.id))}
                      className="text-zinc-600 hover:text-rose-400 p-1"
                      title="Delete invoice"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
