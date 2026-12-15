"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CanvasElement,
  MoodboardItem,
  loadMoodboards,
  saveMoodboards,
} from "@/lib/moodboards";
import {
  ArrowLeft,
  Type,
  Upload,
  ZoomIn,
  ZoomOut,
  Trash2,
  Maximize2,
  Minimize2,
} from "lucide-react";

export default function MoodboardCanvasPage() {
  const params = useParams();
  const boardId = params?.id as string;

  const [boards, setBoards] = useState<MoodboardItem[]>([]);
  const [board, setBoard] = useState<MoodboardItem | null>(null);
  const [zoom, setZoom] = useState(100);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Drag state
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  useEffect(() => {
    const all = loadMoodboards();
    setBoards(all);
    const found = all.find((b) => b.id === boardId) || null;
    setBoard(found);
  }, [boardId]);

  const updateBoard = useCallback(
    (updater: (prev: MoodboardItem) => MoodboardItem) => {
      setBoard((prev) => {
        if (!prev) return prev;
        const updated = updater(prev);
        setBoards((all) => {
          const nextAll = all.map((b) => (b.id === updated.id ? updated : b));
          saveMoodboards(nextAll);
          return nextAll;
        });
        return updated;
      });
    },
    []
  );

  const addElement = useCallback(
    (el: Omit<CanvasElement, "id">) => {
      const id = `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      updateBoard((prev) => ({
        ...prev,
        elements: [...(prev.elements || []), { ...el, id }],
      }));
      setSelectedId(id);
    },
    [updateBoard]
  );

  const updateElement = useCallback(
    (id: string, patch: Partial<CanvasElement>) => {
      updateBoard((prev) => ({
        ...prev,
        elements: (prev.elements || []).map((el) =>
          el.id === id ? { ...el, ...patch } : el
        ),
      }));
    },
    [updateBoard]
  );

  const deleteElement = useCallback(
    (id: string) => {
      updateBoard((prev) => ({
        ...prev,
        elements: (prev.elements || []).filter((el) => el.id !== id),
      }));
      if (selectedId === id) setSelectedId(null);
    },
    [updateBoard, selectedId]
  );

  // Paste handler (Ctrl+V / Cmd+V for screenshots, images, and text)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (!board) return;
      const items = Array.from(e.clipboardData?.items || []);
      const imageItem = items.find((i) => i.type.startsWith("image/"));

      if (imageItem) {
        e.preventDefault();
        const file = imageItem.getAsFile();
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            const count = board.elements?.length || 0;
            addElement({
              type: "image",
              x: 80 + (count % 5) * 40,
              y: 80 + (count % 5) * 40,
              width: 300,
              content: reader.result,
              label: "Pasted Screenshot",
            });
            notify("Screenshot pasted onto canvas");
          }
        };
        reader.readAsDataURL(file);
        return;
      }

      // If not typing inside an input/textarea, allow pasting text as a canvas note
      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;

      const text = e.clipboardData?.getData("text/plain")?.trim();
      if (text) {
        e.preventDefault();
        const count = board.elements?.length || 0;
        addElement({
          type: "text",
          x: 100 + (count % 5) * 40,
          y: 100 + (count % 5) * 40,
          width: 280,
          content: text,
          label: "Note",
        });
        notify("Text note pasted onto canvas");
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [board, addElement, notify]);

  // Global pointer drag handlers
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const scale = zoom / 100;
      const dx = (e.clientX - dragRef.current.startX) / scale;
      const dy = (e.clientY - dragRef.current.startY) / scale;
      updateElement(dragRef.current.id, {
        x: Math.max(0, Math.round(dragRef.current.origX + dx)),
        y: Math.max(0, Math.round(dragRef.current.origY + dy)),
      });
    };

    const onUp = () => {
      dragRef.current = null;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [zoom, updateElement]);

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file, idx) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          addElement({
            type: "image",
            x: 80 + idx * 40,
            y: 80 + idx * 40,
            width: 300,
            content: reader.result,
            label: file.name.replace(/\.[^.]+$/, ""),
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  if (!board) {
    return (
      <div className="p-12 text-center space-y-3">
        <p className="text-sm text-zinc-400">Moodboard not found.</p>
        <Link href="/moodboards" className="text-xs text-[#D4FF00] hover:underline">
          ← Back to Moodboards
        </Link>
      </div>
    );
  }

  const elements = board.elements || [];

  return (
    <div className="flex flex-col h-[calc(100vh-3rem)] bg-[#090A0C] overflow-hidden">
      {/* Canvas Top Toolbar */}
      <div className="px-4 py-2.5 bg-[#0F1115] border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* Left: Back + Title + Brand Swatches */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/moodboards"
            className="p-1.5 rounded-lg bg-[#14171E] border border-white/[0.06] text-zinc-400 hover:text-white transition-colors"
            title="Back to Moodboards"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <input
            type="text"
            value={board.title}
            onChange={(e) => updateBoard((p) => ({ ...p, title: e.target.value }))}
            aria-label="Moodboard title"
            className="bg-transparent text-sm font-bold text-white focus:outline-none border-b border-transparent focus:border-[#D4FF00]/50 px-1 min-w-[160px]"
          />

          <span className="hidden sm:inline text-[11px] font-medium px-2 py-0.5 rounded bg-white/[0.06] text-zinc-300">
            {board.client}
          </span>

          {/* Brand Palette Swatches (Click to drop onto canvas) */}
          <div className="hidden md:flex items-center gap-1.5 pl-2 border-l border-white/[0.08]">
            {board.colors.map((hex, i) => (
              <button
                key={i}
                onClick={() => {
                  addElement({
                    type: "color",
                    x: 80 + (elements.length % 5) * 35,
                    y: 80 + (elements.length % 5) * 35,
                    width: 150,
                    content: hex,
                    label: hex,
                  });
                  notify(`Added ${hex} swatch to canvas`);
                }}
                title={`Drop ${hex} onto canvas`}
                className="w-4 h-4 rounded-full border border-white/25 hover:scale-110 transition-transform"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        {/* Right: Tools & Zoom */}
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              addElement({
                type: "text",
                x: 100 + (elements.length % 5) * 35,
                y: 100 + (elements.length % 5) * 35,
                width: 260,
                content: "Double-click or type notes...",
                label: "Note",
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14171E] hover:bg-[#1B1F29] border border-white/[0.07] text-xs font-medium text-zinc-200 transition-colors"
          >
            <Type className="w-3.5 h-3.5 text-[#D4FF00]" />
            <span>Text</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14171E] hover:bg-[#1B1F29] border border-white/[0.07] text-xs font-medium text-zinc-200 cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5 text-[#D4FF00]" />
            <span>Image</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFileUpload(e.target.files)}
              className="hidden"
            />
          </label>

          {/* Zoom */}
          <div className="flex items-center gap-0.5 bg-[#14171E] border border-white/[0.06] rounded-lg p-0.5 text-[11px]">
            <button
              onClick={() => setZoom((z) => Math.max(50, z - 15))}
              className="p-1 text-zinc-400 hover:text-white"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(100)}
              className="px-1.5 font-mono text-zinc-300 min-w-[40px] text-center"
              title="Reset Zoom"
            >
              {zoom}%
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(160, z + 15))}
              className="p-1 text-zinc-400 hover:text-white"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Dot-Grid Canvas */}
      <div
        ref={canvasRef}
        onClick={() => setSelectedId(null)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFileUpload(e.dataTransfer.files);
        }}
        className="relative flex-1 overflow-auto cursor-default"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <div
          className="relative min-w-[2000px] min-h-[1400px] origin-top-left"
          style={{ transform: `scale(${zoom / 100})` }}
        >
          {elements.length === 0 && (
            <div className="absolute top-32 left-1/2 -translate-x-1/2 text-center space-y-2 pointer-events-none select-none">
              <p className="text-sm font-medium text-zinc-400">
                Blank Moodboard Canvas
              </p>
              <p className="text-xs text-zinc-600">
                Press <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-400">Ctrl+V</kbd> to paste screenshots or text, drag &amp; drop images, or use the toolbar above.
              </p>
            </div>
          )}

          {elements.map((el) => {
            const isSelected = selectedId === el.id;

            return (
              <div
                key={el.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(el.id);
                }}
                onPointerDown={(e) => {
                  if ((e.target as HTMLElement).tagName === "TEXTAREA" || (e.target as HTMLElement).tagName === "BUTTON") {
                    return;
                  }
                  e.stopPropagation();
                  setSelectedId(el.id);
                  dragRef.current = {
                    id: el.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: el.x,
                    origY: el.y,
                  };
                }}
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.width,
                }}
                className={`absolute group rounded-xl transition-shadow cursor-grab active:cursor-grabbing ${
                  isSelected
                    ? "ring-2 ring-[#D4FF00] shadow-2xl z-20"
                    : "ring-1 ring-white/[0.08] hover:ring-white/25 z-10"
                }`}
              >
                {/* Floating Item Controls */}
                <div
                  className={`absolute -top-8 right-0 flex items-center gap-1 bg-[#14171E] border border-white/10 rounded-lg p-0.5 transition-opacity ${
                    isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      updateElement(el.id, { width: Math.max(140, el.width - 50) });
                    }}
                    className="p-1 text-zinc-400 hover:text-white"
                    title="Shrink"
                  >
                    <Minimize2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      updateElement(el.id, { width: Math.min(720, el.width + 50) });
                    }}
                    className="p-1 text-zinc-400 hover:text-white"
                    title="Enlarge"
                  >
                    <Maximize2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteElement(el.id);
                    }}
                    className="p-1 text-zinc-400 hover:text-rose-400"
                    title="Delete"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>

                {el.type === "image" && (
                  <div className="bg-[#0F1115] rounded-xl overflow-hidden">
                    <img
                      src={el.content}
                      alt={el.label || "Moodboard asset"}
                      draggable={false}
                      className="w-full h-auto block select-none"
                    />
                    {el.label && (
                      <div className="px-2.5 py-1.5 text-[10px] text-zinc-400 border-t border-white/[0.06] truncate">
                        {el.label}
                      </div>
                    )}
                  </div>
                )}

                {el.type === "text" && (
                  <div className="bg-[#14171E] rounded-xl p-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                      {el.label || "Note"}
                    </div>
                    <textarea
                      value={el.content}
                      onChange={(e) => updateElement(el.id, { content: e.target.value })}
                      rows={4}
                      className="w-full bg-transparent text-xs text-zinc-100 focus:outline-none resize-y leading-relaxed cursor-text"
                    />
                  </div>
                )}

                {el.type === "color" && (
                  <div className="bg-[#0F1115] rounded-xl overflow-hidden">
                    <div className="h-24 w-full" style={{ backgroundColor: el.content }} />
                    <div className="px-3 py-2 text-xs font-mono text-zinc-200">
                      {el.content}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Subtle Bottom Paste Hint & Toast */}
        <div className="fixed bottom-4 right-5 px-3 py-1.5 rounded-lg bg-[#111318]/90 border border-white/[0.07] text-[11px] text-zinc-400 pointer-events-none">
          {toast || "Paste (Ctrl+V) screenshots or text · Drop images · Drag to arrange"}
        </div>
      </div>
    </div>
  );
}
