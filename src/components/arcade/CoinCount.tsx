"use client";

import { useArcadeSave } from "@/lib/arcade/store";
import Sprite from "@/components/arcade/Sprite";

export default function CoinCount() {
  const { coins } = useArcadeSave();
  return (
    <p className="flex items-center gap-2 font-pixel text-xs text-pixel-yellow">
      <Sprite sheet="coin" />
      <span>
        {coins}
        <span className="sr-only"> {coins === 1 ? "coin" : "coins"}</span>
      </span>
    </p>
  );
}
