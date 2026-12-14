"use client";

import Link from "next/link";
import { Project } from "@/lib/types";
import { Clock, Layers, ArrowUpRight, Video } from "lucide-react";

interface ProjectCardProps {
  project: Project;
}

const STATUS_MAP: Record<
  Project["status"],
  { label: string; dotClass: string; textClass: string }
> = {
  active_review: {
    label: "Active Review",
    dotClass: "bg-amber-400",
    textClass: "text-amber-300",
  },
  needs_revisions: {
    label: "Needs Revisions",
    dotClass: "bg-rose-400",
    textClass: "text-rose-300",
  },
  ready_to_render: {
    label: "Ready to Render",
    dotClass: "bg-emerald-400",
    textClass: "text-emerald-300",
  },
  completed: {
    label: "Completed",
    dotClass: "bg-sky-400",
    textClass: "text-sky-300",
  },
};

export default function ProjectCard({ project }: ProjectCardProps) {
  const isStoryboard = project.type === "storyboard";
  const hasThumbnail = isStoryboard && project.scenes[0]?.thumbnailUrl && !project.scenes[0]?.svgMarkup;
  const statusInfo = STATUS_MAP[project.status];

  return (
    <Link
      href={`/project/${project.id}`}
      className="group bg-[#0F1115] border border-white/[0.07] hover:border-white/20 rounded-2xl overflow-hidden transition-all duration-200 hover:bg-[#12151B] flex flex-col justify-between"
    >
      {/* Clean Visual Preview */}
      <div className="relative h-40 w-full bg-[#14171E] border-b border-white/[0.06] overflow-hidden">
        {hasThumbnail ? (
          <>
            <img
              src={project.scenes[0].thumbnailUrl}
              alt={project.title}
              className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115] via-black/30 to-transparent" />
          </>
        ) : isStoryboard ? (
          <div className="w-full h-full bg-[#F6F4EB] text-[#155E47] p-5 flex flex-col items-center justify-center text-center">
            <p className="font-bold text-sm text-[#155E47] line-clamp-1">
              {project.scenes[0]?.headlineText || project.title}
            </p>
            <p className="font-serif italic text-xs text-[#155E47]/70 mt-1 line-clamp-1">
              “{project.scenes[0]?.spokenAnchor || project.subtitle}”
            </p>
          </div>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#14171E] to-[#0B0D11] flex flex-col items-center justify-center p-5 text-center">
            <div className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center mb-2 group-hover:border-[#D4FF00]/40 transition-colors">
              <Video className="w-4 h-4 text-[#D4FF00]" />
            </div>
            <span className="text-[11px] font-medium text-zinc-400">Remotion Video Suite</span>
          </div>
        )}

        {/* Top-left Client Pill */}
        <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-zinc-200 border border-white/10">
          {project.client}
        </span>

        {/* Top-right Status Dot */}
        <span
          className={`absolute top-3 right-3 inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-sm border border-white/10 ${statusInfo.textClass}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`} />
          {statusInfo.label}
        </span>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-white group-hover:text-[#D4FF00] transition-colors leading-snug">
              {project.title}
            </h3>
            <ArrowUpRight className="w-4 h-4 text-zinc-600 group-hover:text-[#D4FF00] shrink-0 mt-0.5 transition-colors" />
          </div>
          <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
            {project.subtitle}
          </p>
        </div>

        {/* Single Clean Footer Row */}
        <div className="mt-4 pt-3.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-zinc-500" />
              {project.scenesCount} scenes
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-zinc-500" />
              {project.totalDuration}
            </span>
          </div>
          <span className="text-zinc-500 font-medium">{project.format}</span>
        </div>
      </div>
    </Link>
  );
}
