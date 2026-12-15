"use client";

import React, { useState, useMemo } from "react";
import {
  CRMLead,
  DEFAULT_TEAM_MEMBERS,
  LEAD_STAGES,
  LeadStage,
  OutreachChannel,
  useCRMLeads,
} from "@/lib/crm-leads";
import {
  Plus,
  Search,
  Mail,
  Phone,
  MessageSquare,
  Trash2,
  Upload,
  LayoutList,
  Columns3,
  X,
  UserCheck,
  Send,
} from "lucide-react";

export default function CRMPage() {
  const { leads, addLead, importLeadsBulk, updateLead, logOutreach, deleteLead } =
    useCRMLeads();

  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");
  const [stageFilter, setStageFilter] = useState<"all" | LeadStage>("all");
  const [activeUser, setActiveUser] = useState<string>("David");
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);

  // Modals / Drawers
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // Add Lead Form
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [socialHandle, setSocialHandle] = useState("");
  const [source, setSource] = useState("Weekly Automation");
  const [assignee, setAssignee] = useState("David");
  const [valueUsd, setValueUsd] = useState("");

  // Bulk CSV / Paste Import
  const [bulkText, setBulkText] = useState("");

  // Outreach Log Form in Drawer
  const [outreachChannel, setOutreachChannel] = useState<OutreachChannel>("email");
  const [outreachNote, setOutreachNote] = useState("");

  const selectedLead = leads.find((l) => l.id === selectedLeadId) || null;

  const teamMembers = useMemo(() => {
    const set = new Set([...DEFAULT_TEAM_MEMBERS, ...leads.map((l) => l.assignee)]);
    return Array.from(set).filter(Boolean);
  }, [leads]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const okAssignee = assigneeFilter === "all" || l.assignee === assigneeFilter;
      const okStage =
        viewMode === "kanban" || stageFilter === "all" || l.stage === stageFilter;
      const q = searchQuery.toLowerCase();
      const okQuery =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        (l.email || "").toLowerCase().includes(q) ||
        l.source.toLowerCase().includes(q);
      return okAssignee && okStage && okQuery;
    });
  }, [leads, assigneeFilter, stageFilter, searchQuery, viewMode]);

  const stats = useMemo(() => {
    const active = leads.filter((l) => l.stage !== "won" && l.stage !== "lost");
    const callsAndProposals = leads.filter(
      (l) => l.stage === "call_booked" || l.stage === "proposal"
    ).length;
    const pipelineValue = active.reduce((acc, l) => acc + (l.valueUsd || 0), 0);
    const totalOutreach = leads.reduce((acc, l) => acc + (l.logs?.length || 0), 0);
    return {
      total: leads.length,
      callsAndProposals,
      pipelineValue,
      totalOutreach,
    };
  }, [leads]);

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addLead({
      name: name.trim(),
      company: company.trim() || "Independent",
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      socialHandle: socialHandle.trim() || undefined,
      source: source.trim() || "Manual",
      assignee,
      stage: "new",
      valueUsd: parseFloat(valueUsd) || undefined,
    });
    setName("");
    setCompany("");
    setEmail("");
    setPhone("");
    setSocialHandle("");
    setValueUsd("");
    setShowAddModal(false);
  };

  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed = lines.map((line) => {
      const cols = line.split(",").map((c) => c.trim());
      return {
        name: cols[0] || "Unnamed Lead",
        company: cols[1] || "Prospect",
        email: cols[2] || undefined,
        phone: cols[3] || undefined,
        socialHandle: cols[4] || undefined,
        source: cols[5] || "Weekly Automation",
        assignee: activeUser,
        stage: "new" as LeadStage,
      };
    });
    importLeadsBulk(parsed);
    setBulkText("");
    setShowImportModal(false);
  };

  const handleLogOutreach = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !outreachNote.trim()) return;
    logOutreach(selectedLead.id, {
      channel: outreachChannel,
      note: outreachNote.trim(),
      by: activeUser,
    });
    setOutreachNote("");
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/[0.07]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">CRM &amp; Outreach</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Weekly leads, sales collaboration, and Email / Call / Social DM tracking
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Active Team Member Switcher */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#111318] border border-white/[0.06] text-xs">
            <UserCheck className="w-3.5 h-3.5 text-[#D4FF00]" />
            <span className="text-zinc-500">Acting as:</span>
            <select
              value={activeUser}
              onChange={(e) => setActiveUser(e.target.value)}
              aria-label="Active team member"
              className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
            >
              {teamMembers.map((m) => (
                <option key={m} value={m} className="bg-[#111318]">
                  {m}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#111318] hover:bg-[#1A1D24] text-zinc-200 text-xs font-medium border border-white/[0.06]"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            <span>Import Leads</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4FF00] hover:bg-[#c4ec00] text-black font-bold text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-4">
          <span className="text-[11px] font-medium text-zinc-400 block">Total Leads</span>
          <span className="text-2xl font-bold text-white mt-1 block">{stats.total}</span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-4">
          <span className="text-[11px] font-medium text-zinc-400 block">Calls &amp; Proposals</span>
          <span className="text-2xl font-bold text-amber-400 mt-1 block">
            {stats.callsAndProposals}
          </span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-4">
          <span className="text-[11px] font-medium text-zinc-400 block">Outreach Logged</span>
          <span className="text-2xl font-bold text-sky-400 mt-1 block">
            {stats.totalOutreach}
          </span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-4">
          <span className="text-[11px] font-medium text-zinc-400 block">Active Pipeline</span>
          <span className="text-2xl font-bold text-emerald-400 mt-1 block">
            ${stats.pipelineValue.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Filter & View Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-0.5 p-1 bg-[#111318] rounded-xl border border-white/[0.06]">
            <button
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                viewMode === "list" ? "bg-white/[0.1] text-white" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                viewMode === "kanban" ? "bg-white/[0.1] text-white" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Pipeline</span>
            </button>
          </div>

          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            aria-label="Filter by assignee"
            className="bg-[#111318] text-zinc-300 text-xs rounded-xl px-3 py-1.5 border border-white/[0.06]"
          >
            <option value="all" className="bg-[#111318]">All Team</option>
            {teamMembers.map((m) => (
              <option key={m} value={m} className="bg-[#111318]">{m}</option>
            ))}
          </select>

          {viewMode === "list" && (
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as "all" | LeadStage)}
              aria-label="Filter by stage"
              className="bg-[#111318] text-zinc-300 text-xs rounded-xl px-3 py-1.5 border border-white/[0.06]"
            >
              <option value="all" className="bg-[#111318]">All Stages</option>
              {LEAD_STAGES.map((s) => (
                <option key={s.id} value={s.id} className="bg-[#111318]">{s.label}</option>
              ))}
            </select>
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads, companies..."
            className="w-full bg-[#111318] text-zinc-200 placeholder-zinc-500 text-xs rounded-xl pl-8 pr-3 py-2 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Main Content: List or Kanban Pipeline */}
      {viewMode === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3 items-start overflow-x-auto">
          {LEAD_STAGES.filter((s) => s.id !== "lost").map((col) => {
            const colLeads = filteredLeads.filter((l) => l.stage === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedLeadId) {
                    updateLead(draggedLeadId, { stage: col.id });
                    setDraggedLeadId(null);
                  }
                }}
                className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-3 space-y-2.5 min-h-[360px]"
              >
                <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <span className={`w-2 h-2 rounded-full ${col.dotClass}`} />
                    {col.label}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">{colLeads.length}</span>
                </div>

                <div className="space-y-2">
                  {colLeads.map((lead) => (
                    <div
                      key={lead.id}
                      draggable
                      onDragStart={() => setDraggedLeadId(lead.id)}
                      onDragEnd={() => setDraggedLeadId(null)}
                      onClick={() => setSelectedLeadId(lead.id)}
                      className="p-3 rounded-xl bg-[#14171E] border border-white/[0.06] hover:border-white/20 cursor-pointer space-y-2"
                    >
                      <div>
                        <p className="text-xs font-bold text-white leading-snug">{lead.name}</p>
                        <p className="text-[11px] text-zinc-400 truncate">{lead.company}</p>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-white/[0.05]">
                        <span>{lead.assignee}</span>
                        <span>{lead.logs?.length || 0} logs</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.06] text-[11px] text-zinc-500 uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Lead</th>
                <th className="px-4 py-3 font-medium">Outreach</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 font-medium">Stage</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Value</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filteredLeads.map((lead) => {
                const st = LEAD_STAGES.find((s) => s.id === lead.stage) || LEAD_STAGES[0];
                return (
                  <tr
                    key={lead.id}
                    onClick={() => setSelectedLeadId(lead.id)}
                    className="hover:bg-white/[0.02] cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{lead.name}</div>
                      <div className="text-[11px] text-zinc-400">{lead.company}</div>
                    </td>

                    <td
                      className="px-4 py-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-1.5">
                        {lead.email && (
                          <a
                            href={`mailto:${lead.email}`}
                            onClick={() =>
                              logOutreach(lead.id, {
                                channel: "email",
                                note: `Opened email to ${lead.email}`,
                                by: activeUser,
                              })
                            }
                            className="p-1.5 rounded-lg bg-[#14171E] border border-white/[0.06] text-zinc-300 hover:text-[#D4FF00]"
                            title={`Email ${lead.email}`}
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {lead.phone && (
                          <a
                            href={`tel:${lead.phone}`}
                            onClick={() =>
                              logOutreach(lead.id, {
                                channel: "call",
                                note: `Called ${lead.phone}`,
                                by: activeUser,
                              })
                            }
                            className="p-1.5 rounded-lg bg-[#14171E] border border-white/[0.06] text-zinc-300 hover:text-emerald-400"
                            title={`Call ${lead.phone}`}
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          onClick={() => {
                            setSelectedLeadId(lead.id);
                            setOutreachChannel("dm");
                          }}
                          className="p-1.5 rounded-lg bg-[#14171E] border border-white/[0.06] text-zinc-300 hover:text-sky-400"
                          title="Log Social DM / Outreach"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[10px] text-zinc-500 ml-1">
                          {lead.logs?.length || 0}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={lead.assignee}
                        onChange={(e) => updateLead(lead.id, { assignee: e.target.value })}
                        aria-label={`Assignee for ${lead.name}`}
                        className="bg-[#14171E] text-zinc-200 text-[11px] rounded-lg px-2 py-1 border border-white/[0.06]"
                      >
                        {teamMembers.map((m) => (
                          <option key={m} value={m} className="bg-[#111318]">{m}</option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={lead.stage}
                        onChange={(e) =>
                          updateLead(lead.id, { stage: e.target.value as LeadStage })
                        }
                        aria-label={`Stage for ${lead.name}`}
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border focus:outline-none cursor-pointer ${st.cls}`}
                      >
                        {LEAD_STAGES.map((s) => (
                          <option key={s.id} value={s.id} className="bg-[#111318] text-zinc-200">
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3 text-zinc-400">{lead.source}</td>
                    <td className="px-4 py-3 font-semibold text-white">
                      {lead.valueUsd ? `$${lead.valueUsd.toLocaleString()}` : "—"}
                    </td>
                    <td
                      className="px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => deleteLead(lead.id)}
                        className="text-zinc-600 hover:text-rose-400 p-1"
                        title="Delete lead"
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
      )}

      {/* Slide-Over Lead & Outreach Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0F1115] border-l border-white/[0.08] h-full flex flex-col justify-between overflow-y-auto p-5 space-y-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/[0.07]">
                <div>
                  <h2 className="text-base font-bold text-white">{selectedLead.name}</h2>
                  <p className="text-xs text-zinc-400">{selectedLead.company}</p>
                </div>
                <button
                  onClick={() => setSelectedLeadId(null)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Editable Details */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1">Stage</label>
                  <select
                    value={selectedLead.stage}
                    onChange={(e) =>
                      updateLead(selectedLead.id, { stage: e.target.value as LeadStage })
                    }
                    className="w-full bg-[#14171E] text-zinc-200 rounded-lg px-2.5 py-2 border border-white/[0.06]"
                  >
                    {LEAD_STAGES.map((s) => (
                      <option key={s.id} value={s.id} className="bg-[#111318]">{s.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1">Owner</label>
                  <select
                    value={selectedLead.assignee}
                    onChange={(e) => updateLead(selectedLead.id, { assignee: e.target.value })}
                    className="w-full bg-[#14171E] text-zinc-200 rounded-lg px-2.5 py-2 border border-white/[0.06]"
                  >
                    {teamMembers.map((m) => (
                      <option key={m} value={m} className="bg-[#111318]">{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1">Email</label>
                  <input
                    type="email"
                    value={selectedLead.email || ""}
                    onChange={(e) => updateLead(selectedLead.id, { email: e.target.value })}
                    placeholder="email@company.com"
                    className="w-full bg-[#14171E] text-zinc-200 rounded-lg px-2.5 py-2 border border-white/[0.06]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1">Phone</label>
                  <input
                    type="text"
                    value={selectedLead.phone || ""}
                    onChange={(e) => updateLead(selectedLead.id, { phone: e.target.value })}
                    placeholder="+1 555..."
                    className="w-full bg-[#14171E] text-zinc-200 rounded-lg px-2.5 py-2 border border-white/[0.06]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1">Social Handle</label>
                  <input
                    type="text"
                    value={selectedLead.socialHandle || ""}
                    onChange={(e) => updateLead(selectedLead.id, { socialHandle: e.target.value })}
                    placeholder="@handle / LinkedIn"
                    className="w-full bg-[#14171E] text-zinc-200 rounded-lg px-2.5 py-2 border border-white/[0.06]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1">Follow-up Date</label>
                  <input
                    type="date"
                    value={selectedLead.nextFollowUp || ""}
                    onChange={(e) => updateLead(selectedLead.id, { nextFollowUp: e.target.value })}
                    className="w-full bg-[#14171E] text-zinc-200 rounded-lg px-2.5 py-2 border border-white/[0.06]"
                  />
                </div>
              </div>

              {/* Log Outreach Form */}
              <form
                onSubmit={handleLogOutreach}
                className="p-3.5 rounded-xl bg-[#14171E] border border-white/[0.07] space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Log Outreach ({activeUser})</span>
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: "email", label: "Email" },
                        { id: "call", label: "Call" },
                        { id: "dm", label: "Social DM" },
                      ] as const
                    ).map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setOutreachChannel(ch.id)}
                        className={`px-2 py-1 rounded text-[10px] font-semibold ${
                          outreachChannel === ch.id
                            ? "bg-[#D4FF00] text-black"
                            : "bg-black/30 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {ch.label}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  value={outreachNote}
                  onChange={(e) => setOutreachNote(e.target.value)}
                  placeholder="What happened on this email, call, or DM?..."
                  rows={2}
                  className="w-full bg-[#090A0C] text-zinc-200 placeholder-zinc-600 text-xs rounded-lg p-2.5 border border-white/[0.06] resize-none focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={!outreachNote.trim()}
                  className="w-full py-2 rounded-lg bg-[#155E47] hover:bg-[#197055] disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Log Activity</span>
                </button>
              </form>

              {/* Outreach Activity Feed */}
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-zinc-400 block">
                  Outreach History ({selectedLead.logs?.length || 0})
                </span>
                {(selectedLead.logs || []).length === 0 ? (
                  <p className="text-xs text-zinc-600">No outreach logged yet.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedLead.logs.map((log) => (
                      <div
                        key={log.id}
                        className="p-2.5 rounded-xl bg-[#14171E] border border-white/[0.05] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10px] text-zinc-400">
                          <span className="uppercase font-bold text-[#D4FF00]">
                            {log.channel} • {log.by}
                          </span>
                          <span>{log.at}</span>
                        </div>
                        <p className="text-zinc-200">{log.note}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleCreateLead}
            className="w-full max-w-md bg-[#0F1115] border border-white/[0.1] rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.07]">
              <h3 className="text-sm font-bold text-white">Add Lead</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contact name *"
              required
              className="w-full bg-[#14171E] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
            />
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company / Brand"
              className="w-full bg-[#14171E] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="bg-[#14171E] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
              />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone"
                className="bg-[#14171E] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={socialHandle}
                onChange={(e) => setSocialHandle(e.target.value)}
                placeholder="Social handle / URL"
                className="bg-[#14171E] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
              />
              <input
                type="number"
                value={valueUsd}
                onChange={(e) => setValueUsd(e.target.value)}
                placeholder="Deal Value ($)"
                className="bg-[#14171E] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Lead source"
                className="bg-[#14171E] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
              />
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="bg-[#14171E] text-zinc-200 text-xs rounded-xl px-3 py-2.5 border border-white/[0.06]"
              >
                {teamMembers.map((m) => (
                  <option key={m} value={m} className="bg-[#111318]">{m}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-3 py-2 text-xs text-zinc-400">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#D4FF00] text-black font-bold text-xs">
                Save Lead
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bulk Import Weekly Leads Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleBulkImport}
            className="w-full max-w-lg bg-[#0F1115] border border-white/[0.1] rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.07]">
              <div>
                <h3 className="text-sm font-bold text-white">Import Weekly Leads (CSV)</h3>
                <p className="text-[11px] text-zinc-400">
                  Paste one lead per line: Name, Company, Email, Phone, Social, Source
                </p>
              </div>
              <button type="button" onClick={() => setShowImportModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              rows={6}
              placeholder="Jane Doe, Acme Studio, jane@acme.com, +15551234, @janedoe, Weekly Automation"
              className="w-full bg-[#14171E] text-zinc-100 placeholder-zinc-600 text-xs font-mono rounded-xl p-3 border border-white/[0.06]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowImportModal(false)} className="px-3 py-2 text-xs text-zinc-400">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#D4FF00] text-black font-bold text-xs">
                Import Leads
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
