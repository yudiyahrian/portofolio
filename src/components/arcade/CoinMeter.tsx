import { COINS, coinsLeft, untilNextFalls, type Limits } from "@/lib/arcade/coins";
import { cn } from "@/lib/utils";
import Sprite from "@/components/arcade/Sprite";

interface CoinMeterProps {
  used: number;
  limits: Limits;
  /** What is counted, for example "9 tries" */
  name: (left: number) => string;
  /** One block for each, instead of a bar that shrinks evenly */
  inBlocks?: boolean;
  className?: string;
}

/** The coins that you still get, and how long it takes until the next one falls. */
export default function CoinMeter({ used, limits, name, inBlocks = false, className }: CoinMeterProps) {
  const coins = coinsLeft(used, limits);
  const next = untilNextFalls(used, limits);
  const blocks = next && Math.round(next.left / next.share);

  return (
    <div className={cn("flex items-center gap-3 h-11 px-2.5 bg-[#0b1026] border-3 border-[#1a1c2c]", className)}>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: COINS }, (_, i) => (
          <span key={i} className="relative flex">
            <Sprite sheet="coin" className="arcade-shadow" />
            <Sprite sheet="coin" className={cn("coin-ready absolute inset-0", i >= coins && "coin-fallen")} />
          </span>
        ))}
      </span>
      <span
        key={coins} // a full bar for every coin
        aria-hidden="true"
        className={cn("coin-time flex-1 h-4", coins < COINS && "coin-time-short")}
        style={
          {
            "--blocks": inBlocks && blocks ? blocks : 1,
            clipPath: `inset(0 ${(1 - (next ? next.share : 1)) * 100}% 0 0)`,
          } as React.CSSProperties
        }
      />
      <span className="min-w-16 whitespace-nowrap text-right font-pixel text-[10px] text-white">
        <span className="sr-only">
          {coins === 1 ? "The last coin stays. " : `${coins} coins are still there. The next one falls in `}
        </span>
        {next ? name(Math.ceil(next.left)) : <span aria-hidden="true">SAFE</span>}
      </span>
    </div>
  );
}
