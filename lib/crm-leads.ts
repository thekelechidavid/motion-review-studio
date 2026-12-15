"use client";

import { useState, useEffect, useCallback } from "react";

export type LeadStage =
  | "new"
  | "contacted"
  | "replied"
  | "call_booked"
  | "proposal"
  | "won"
  | "lost";

export type OutreachChannel = "email" | "call" | "dm";

export interface OutreachLog {
  id: string;
  channel: OutreachChannel;
  note: string;
  by: string;
  at: string;
}

export interface CRMLead {
  id: string;
  name: string;
  company: string;
  email?: string;
  phone?: string;
  socialHandle?: string;
  source: string;
  assignee: string;
  stage: LeadStage;
  valueUsd?: number;
  nextFollowUp?: string;
  notes?: string;
  logs: OutreachLog[];
  createdAt: string;
}

export const LEAD_STAGES: { id: LeadStage; label: string; dotClass: string; cls: string }[] = [
  { id: "new", label: "New Lead", dotClass: "bg-zinc-400", cls: "bg-zinc-800 text-zinc-300 border-white/10" },
  { id: "contacted", label: "Contacted", dotClass: "bg-sky-400", cls: "bg-sky-500/15 text-sky-300 border-sky-500/30" },
  { id: "replied", label: "Replied", dotClass: "bg-violet-400", cls: "bg-violet-500/15 text-violet-300 border-violet-500/30" },
  { id: "call_booked", label: "Call Booked", dotClass: "bg-amber-400", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  { id: "proposal", label: "Proposal Sent", dotClass: "bg-orange-400", cls: "bg-orange-500/15 text-orange-300 border-orange-500/30" },
  { id: "won", label: "Won", dotClass: "bg-emerald-400", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  { id: "lost", label: "Lost", dotClass: "bg-rose-400", cls: "bg-rose-500/15 text-rose-300 border-rose-500/30" },
];

export const DEFAULT_TEAM_MEMBERS = ["David", "Sales Rep"];

const STORAGE_KEY = "motion_studio_crm_leads_v1";

const DEFAULT_LEADS: CRMLead[] = [
  {
    id: "lead_1",
    name: "Victoria Banaszczyk",
    company: "Center Lock Media",
    email: "",
    socialHandle: "LinkedIn",
    source: "LinkedIn Outreach",
    assignee: "David",
    stage: "replied",
    valueUsd: 3500,
    nextFollowUp: "2026-12-17",
    notes: "Trial motion video delivered; reviewing monthly retainer.",
    logs: [
      {
        id: "log_1",
        channel: "dm",
        note: "Sent sample motion video via LinkedIn DM",
        by: "David",
        at: "2026-12-12 14:30",
      },
    ],
    createdAt: "2026-12-10",
  },
  {
    id: "lead_2",
    name: "Ivica Dukoski",
    company: "Founder / Tech",
    socialHandle: "X / Twitter",
    source: "Inbound X DM",
    assignee: "Sales Rep",
    stage: "proposal",
    valueUsd: 3500,
    nextFollowUp: "2026-12-18",
    notes: "12-16 monthly vertical videos retainer proposal.",
    logs: [],
    createdAt: "2026-12-11",
  },
  {
    id: "lead_3",
    name: "Lars Davies",
    company: "Kalypton Group",
    source: "Weekly Automation",
    assignee: "David",
    stage: "call_booked",
    valueUsd: 5000,
    nextFollowUp: "2026-12-19",
    notes: "Enterprise software & fintech kinetic explainer series.",
    logs: [],
    createdAt: "2026-12-13",
  },
];

export function useCRMLeads() {
  const [leads, setLeads] = useState<CRMLead[]>(DEFAULT_LEADS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setLeads(parsed);
      }
    } catch {}
  }, []);

  const persist = useCallback((next: CRMLead[]) => {
    setLeads(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const addLead = useCallback(
    (lead: Omit<CRMLead, "id" | "logs" | "createdAt">) => {
      const item: CRMLead = {
        ...lead,
        id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        logs: [],
        createdAt: new Date().toISOString().slice(0, 10),
      };
      persist([item, ...leads]);
      return item;
    },
    [leads, persist]
  );

  const importLeadsBulk = useCallback(
    (newLeads: Omit<CRMLead, "id" | "logs" | "createdAt">[]) => {
      const created = newLeads.map((l, idx) => ({
        ...l,
        id: `lead_${Date.now()}_${idx}`,
        logs: [],
        createdAt: new Date().toISOString().slice(0, 10),
      }));
      persist([...created, ...leads]);
    },
    [leads, persist]
  );

  const updateLead = useCallback(
    (id: string, patch: Partial<CRMLead>) => {
      persist(leads.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    },
    [leads, persist]
  );

  const logOutreach = useCallback(
    (id: string, entry: Omit<OutreachLog, "id" | "at">) => {
      const logItem: OutreachLog = {
        ...entry,
        id: `log_${Date.now()}`,
        at: new Date().toLocaleString([], {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      persist(
        leads.map((l) => {
          if (l.id !== id) return l;
          const nextStage = l.stage === "new" ? "contacted" : l.stage;
          return {
            ...l,
            stage: nextStage,
            logs: [logItem, ...(l.logs || [])],
          };
        })
      );
    },
    [leads, persist]
  );

  const deleteLead = useCallback(
    (id: string) => {
      persist(leads.filter((l) => l.id !== id));
    },
    [leads, persist]
  );

  return {
    leads,
    addLead,
    importLeadsBulk,
    updateLead,
    logOutreach,
    deleteLead,
  };
}
