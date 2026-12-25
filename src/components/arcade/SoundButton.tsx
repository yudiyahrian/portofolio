"use client";

import { useEffect } from "react";
import { loadSounds, turnSoundOff, turnSoundOn } from "@/lib/arcade/sound";
import { useArcadeSave } from "@/lib/arcade/store";
import { cn } from "@/lib/utils";

const SPEAKER = "M0 3H2V2H3V1H4V0H5V9H4V8H3V7H2V6H0Z";
const WAVES = "M6 3H7V6H6ZM8 1H9V2H10V7H9V8H8V7H9V2H8Z";
const CROSS = "M6 2H7V3H8V4H9V3H10V2H11V3H10V4H9V5H10V6H11V7H10V6H9V5H8V6H7V7H6V6H7V5H8V4H7V3H6Z";

export default function SoundButton() {
  const { sound } = useArcadeSave();

  // For a visitor who turned it on earlier
  useEffect(() => {
    if (sound) loadSounds();
  }, [sound]);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={sound}
      onClick={(event) => {
        if (sound) turnSoundOff();
        else turnSoundOn();
        // After a click with the mouse, the space bar should go back to the game
        if (event.detail > 0) event.currentTarget.blur();
      }}
      className={cn(
        "flex items-center gap-2 p-3.5 -m-3.5 font-pixel text-[10px] cursor-pointer touch-manipulation transition-colors",
        sound ? "text-green-400 hover:text-green-300" : "text-slate-300 hover:text-white",
      )}
    >
      <svg viewBox="0 0 11 9" className="h-4.5" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
        <path d={SPEAKER + (sound ? WAVES : CROSS)} />
      </svg>
      <span>
        SOUND
        <span aria-hidden="true" className="inline-block w-[4ch] pl-[1ch]">
          {sound ? "ON" : "OFF"}
        </span>
      </span>
    </button>
  );
}
