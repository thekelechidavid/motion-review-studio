"use client";

import React, { useState } from "react";
import { X, Copy, Check, Download, Sparkles } from "lucide-react";

interface ThumbnailSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  brief: {
    sessionTitle: string;
    mode: "create" | "refine";
    prompt: string;
    refinePrompt: string;
    aspectRatio: string;
    imageSize: string;
    clientName: string;
    primaryFont: string;
    secondaryFont: string;
    typographyRules: string;
    palette: { name: string; hex: string }[];
    selectedSkillNames: string[];
    uploadedFontNames: string[];
    customBrandDocNames: string[];
    referenceNotes: {
      name: string;
      note: string;
      creator?: string;
      obsidianPath?: string;
      webUrl?: string;
    }[];
    characterLabels: string[];
    baseThumbnailUrl?: string | null;
  };
}

export default function ThumbnailSyncModal({
  isOpen,
  onClose,
  brief,
}: ThumbnailSyncModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const generateMarkdown = () => {
    const activePrompt =
      brief.mode === "refine" && brief.refinePrompt.trim()
        ? brief.refinePrompt.trim()
        : brief.prompt.trim() || "(No prompt entered yet — use creative direction below)";

    let md = `# Thumbnail Generation Request for Antigravity\n`;
    md += `> **Client:** ${brief.clientName || "Custom Client"} | **Format:** ${brief.aspectRatio} | **Target:** ${brief.imageSize}\n`;
    md += `> **Mode:** ${brief.mode === "refine" ? "Refinement" : "New Thumbnail"} | **Requested:** ${new Date().toLocaleString()}\n\n`;

    if (brief.sessionTitle.trim()) {
      md += `**Title:** ${brief.sessionTitle.trim()}\n\n`;
    }

    md += `## 1. Creative Prompt\n`;
    md += `${activePrompt}\n\n`;

    md += `## 2. Brand & Typography Specification\n`;
    md += `- **Primary Font:** ${brief.primaryFont}\n`;
    md += `- **Secondary Font:** ${brief.secondaryFont}\n`;
    if (brief.typographyRules) {
      md += `- **Typography Rules:** ${brief.typographyRules}\n`;
    }
    if (brief.palette.length > 0) {
      md += `- **Color Palette:** ${brief.palette
        .map((c) => `${c.name} (\`${c.hex}\`)`)
        .join(", ")}\n`;
    }
    if (brief.uploadedFontNames.length > 0) {
      md += `- **Custom Fonts:** ${brief.uploadedFontNames.join(", ")}\n`;
    }
    if (brief.selectedSkillNames.length > 0) {
      md += `- **Attached AI Skills:** ${brief.selectedSkillNames.join(", ")}\n`;
    }
    if (brief.customBrandDocNames.length > 0) {
      md += `- **Attached Brand Docs:** ${brief.customBrandDocNames.join(", ")}\n`;
    }

    if (brief.characterLabels.length > 0 || brief.referenceNotes.length > 0 || brief.baseThumbnailUrl) {
      md += `\n## 3. Visual Assets & References\n`;
      if (brief.characterLabels.length > 0) {
        md += `- **Subject / Character Assets:** ${brief.characterLabels.join(", ")}\n`;
      }
      if (brief.referenceNotes.length > 0) {
        brief.referenceNotes.forEach((r, idx) => {
          const meta = [
            r.creator ? `Channel: ${r.creator}` : "",
            r.obsidianPath ? `Obsidian: \`${r.obsidianPath}\`` : "",
            r.webUrl ? `Studio: \`${r.webUrl}\`` : "",
          ]
            .filter(Boolean)
            .join(" | ");
          md += `- **Reference #${idx + 1} (${r.name}):** ${r.note}${meta ? ` — ${meta}` : ""}\n`;
        });
      }
      if (brief.baseThumbnailUrl) {
        md += `- **Base Draft to Refine:** \`${brief.baseThumbnailUrl}\`\n`;
      }
    }

    md += `\n## 4. Antigravity Execution Instructions\n`;
    md += `- Generate the finished ${brief.aspectRatio} thumbnail using Nano Banana (\`image-generator\`) following all brand palette and typography rules above.\n`;
    md += `- Save the final PNG into \`motion-review-studio/public/generated-thumbnails/\`, register it in \`history.json\`, and push to GitHub so it appears in Motion Studio.\n`;

    return md;
  };

  const markdownContent = generateMarkdown();

  const handleCopy = () => {
    navigator.clipboard.writeText(markdownContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    const blob = new Blob([markdownContent], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `THUMBNAIL_BRIEF_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-[#0F1115] border border-white/[0.1] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-[#14171E] border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#D4FF00]/15 text-[#D4FF00]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Send Thumbnail Brief to Antigravity</h3>
              <p className="text-[11px] text-zinc-400">
                Copy and paste into Antigravity chat to generate with Nano Banana (no API billing needed)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1">
          <pre className="w-full bg-[#090A0C] border border-white/[0.07] rounded-xl p-4 text-[11px] font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed">
            {markdownContent}
          </pre>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#14171E] border-t border-white/[0.08] flex items-center justify-between gap-3">
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-medium text-zinc-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .md</span>
          </button>

          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4FF00] hover:bg-[#c4ec00] text-black font-bold text-xs transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied Brief!" : "Copy Brief for Antigravity"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
