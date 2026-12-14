"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import RoughCutReviewer from "@/components/RoughCutReviewer";

export default function CuttingRoomPage() {
  return (
    <div className="min-h-screen bg-[#090A0C] text-white flex flex-col justify-between">
      <div>
        <Navbar />
        <main>
          <RoughCutReviewer />
        </main>
      </div>

      <footer className="border-t border-white/[0.06] bg-[#090A0C] py-5 px-4 sm:px-6 lg:px-8 text-[11px] text-zinc-500">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span>Growithkeda Motion Studio</span>
          <span>Cutting Room</span>
        </div>
      </footer>
    </div>
  );
}
