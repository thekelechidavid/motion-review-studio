"use client";

import Link from "next/link";
import { Project } from "@/lib/types";
import { Clock, Layers, ArrowUpRight, Video } from "lucide-react";

interface ProjectCardProps {
  project: Project;
}

const PROJECT_THUMBNAILS: Record<string, string> = {
  "dr-kaka-glp1-candidates": "/out/glpcandidates/scene_01.jpg",
  "personal-pimple-backward-rupture": "/images/personal/pimple-rupture/scene_01.jpg",
  "growithkeda-openai-downsizes": "/videos/growithkeda/openai-downsizes/scene_01_hook.jpg",
  "dr-kaka-glp1-lifestyle-resistance": "/out/glp1lifestyle/scene_01.jpg",
  "dr-kaka-is-glp1-safe": "/out/isglp1safe/scene_01.jpg",
  "dr-kaka-glp1-intro": "/out/glp1intro/scene_01.jpg",
  "dr-kaka-african-food": "/out/africanfood/scene_01.jpg",
};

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
  const thumbnailSrc =
    PROJECT_THUMBNAILS[project.id] || project.scenes[0]?.thumbnailUrl || null;
  const svgMarkup = !thumbnailSrc ? project.scenes[0]?.svgMarkup : null;
  const statusInfo = STATUS_MAP[project.status];

  return (
    <Link
      href={`/project/${project.id}`}
      className="group bg-[#0F1115] border border-white/[0.07] hover:border-white/20 rounded-2xl overflow-hidden transition-all duration-200 hover:bg-[#12151B] flex flex-col justify-between"
    >
      {/* Visual Project Thumbnail */}
      <div className="relative h-44 w-full bg-[#14171E] border-b border-white/[0.06] overflow-hidden">
        {thumbnailSrc ? (
          <>
            <img
              src={thumbnailSrc}
              alt={project.title}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/90 via-black/15 to-black/35" />
          </>
        ) : svgMarkup ? (
          <div className="w-full h-full bg-[#061A10] flex items-center justify-center p-2 overflow-hidden">
            <div
              className="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:object-contain group-hover:scale-105 transition-transform duration-500"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/60 via-transparent to-black/25 pointer-events-none" />
          </div>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#14171E] to-[#0B0D11] flex flex-col items-center justify-center p-5 text-center">
            <div className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center mb-2">
              <Video className="w-4 h-4 text-[#D4FF00]" />
            </div>
            <span className="text-[11px] font-medium text-zinc-400">Motion Suite</span>
          </div>
        )}

        {/* Top-left Client Pill */}
        <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-black/75 backdrop-blur-sm text-zinc-100 border border-white/10">
          {project.client}
        </span>

        {/* Top-right Status Dot */}
        <span
          className={`absolute top-3 right-3 inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-sm border border-white/10 ${statusInfo.textClass}`}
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
