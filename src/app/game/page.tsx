"use client";

import dynamic from "next/dynamic";

// Canvas game must be client-side only (no SSR)
const GameCanvas = dynamic(() => import("@/components/game/GameCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full text-[#4a7c59] text-sm tracking-widest">
      LOADING WORLD...
    </div>
  ),
});

export default function GamePage() {
  return (
    <div className="w-full h-full">
      <GameCanvas />
    </div>
  );
}
