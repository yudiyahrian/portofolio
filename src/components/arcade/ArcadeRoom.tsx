import Image from "next/image";
import Link from "next/link";
import { arcadeGames, type ArcadeGame } from "@/data/arcade";
import { cn } from "@/lib/utils";
import Arrow from "@/components/arcade/Arrow";
import CoinCount from "@/components/arcade/CoinCount";
import MachineLink from "@/components/arcade/MachineLink";
import SoundButton from "@/components/arcade/SoundButton";

interface ArcadeRoomProps {
  /** Slug of the machine you are standing at */
  game: string;
  /** A wide machine needs a wider room, and more space before its neighbors fit */
  wide?: boolean;
  children: React.ReactNode;
}

/** The dark room around a machine, with the next ones in the row standing beside it on wide screens. */
export default function ArcadeRoom({ game, wide = false, children }: ArcadeRoomProps) {
  const spot = arcadeGames.findIndex((g) => g.slug === game);
  const left = arcadeGames.at(spot - 1)!;
  const right = arcadeGames[(spot + 1) % arcadeGames.length];
  const show = wide ? "xl:block" : "lg:block";
  return (
    <section className="dark relative mt-16 bg-dark-900 text-white border-b-3 border-dark-700 arcade-focus">
      <div className="absolute inset-0 bg-pixel-grid bg-size-[32px_32px]" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-32 arcade-carpet" aria-hidden="true" />
      <div
        className={cn(
          "relative mx-auto px-2 sm:px-6 lg:px-8 pt-3 pb-10",
          wide ? "max-w-7xl sideways:px-2" : "max-w-6xl",
        )}
      >
        <div className="flex items-center justify-between px-2 sm:px-0 mb-3 lg:absolute lg:inset-x-8 lg:top-3">
          <Link
            href="/arcade"
            className="flex items-center gap-2 font-pixel text-[10px] py-2 text-slate-300 hover:text-white transition-colors"
          >
            <Arrow direction="left" className="h-3" />
            ARCADE
          </Link>
          <div className="flex items-center gap-6">
            <SoundButton />
            <CoinCount />
          </div>
        </div>
        <div className="flex items-end justify-between">
          <Neighbor game={left} className={show} />
          {children}
          <Neighbor game={right} className={show} />
        </div>
      </div>
    </section>
  );
}

function Neighbor({ game, className }: { game: ArcadeGame; className: string }) {
  return (
    <MachineLink
      href={`/arcade/${game.slug}`}
      className={cn("group hidden w-54 shrink-0 text-center text-slate-400 hover:text-white transition-colors", className)}
    >
      <span className="block font-pixel text-[10px] leading-relaxed mb-3">{game.title}</span>
      <Image
        src={`/images/arcade/${game.slug}.png`}
        alt=""
        width={72}
        height={104}
        unoptimized
        loading="eager"
        className="image-rendering-pixel w-54 h-78 brightness-40 group-hover:brightness-100 group-focus-visible:brightness-100 transition-[filter]"
      />
    </MachineLink>
  );
}
