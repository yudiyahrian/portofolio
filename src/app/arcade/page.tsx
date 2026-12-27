import type { Metadata } from "next";
import Image from "next/image";
import Lobby from "@/components/arcade/Lobby";

export const metadata: Metadata = {
  title: "Arcade",
  description:
    "Nine small games to play in your browser. Earn coins in a samurai duel, a brick breaker or a typing race, and spend them at a claw machine and a vending machine.",
};

export default function ArcadePage() {
  return (
    <Lobby intro="Play for real prizes: my projects as plushies, my skills as snacks, and pixels on a board that everybody shares.">
      {/* Not a page of this app: next.config.js gets it from Cloudflare */}
      <a href="/dimeboard" className="group md:col-span-2 grid gap-6 md:grid-cols-2 md:gap-16 items-center">
        <Image
          src="/dimeboard/board.png"
          alt=""
          width={1000}
          height={1000}
          unoptimized
          className="w-full aspect-video object-cover bg-[#274a86] border-3 border-dark-700 dark:border-dark-600"
        />
        <div>
          <h2 className="font-pixel text-lg leading-relaxed text-dark-900 dark:text-white">DIMEBOARD</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            One board with a million pixels for all visitors of this site. Draw something on it, and pay with the coins you win here.
          </p>
          <p className="font-pixel text-[10px] leading-relaxed text-yellow-700 dark:text-pixel-yellow mt-4">1 coin buys 10 pixels</p>
          <span className="inline-block mt-5 pixel-btn-primary">OPEN THE BOARD</span>
        </div>
      </a>
    </Lobby>
  );
}
