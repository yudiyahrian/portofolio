import type { Metadata } from "next";
import Image from "next/image";
import { arcadeGames, plushies, snacks } from "@/data/arcade";
import CoinCount from "@/components/arcade/CoinCount";
import MachineLink from "@/components/arcade/MachineLink";
import PrizeShelf from "@/components/arcade/PrizeShelf";
import SoundButton from "@/components/arcade/SoundButton";

export const metadata: Metadata = {
  title: "Arcade",
  description:
    "Six small games to play in your browser: a samurai duel, Ultimate Tic-Tac-Toe, bugs to squash, a quiz about my projects, a claw machine, and a vending machine that sells my skills.",
};

export default function ArcadePage() {
  return (
    <>
      <section className="dark relative mt-16 bg-dark-900 text-white border-b-3 border-dark-700 arcade-focus">
        <div className="absolute inset-0 bg-pixel-grid bg-size-[32px_32px]" aria-hidden="true" />
        <div className="hidden lg:block absolute inset-x-0 bottom-0 h-36 arcade-carpet" aria-hidden="true" />

        <div className="relative max-w-6xl mx-auto lg:px-8 pt-4 lg:pb-8">
          <div className="flex justify-end gap-6 px-4 lg:px-0">
            <SoundButton />
            <CoinCount />
          </div>
          <h1 className="arcade-sign font-pixel text-4xl sm:text-6xl text-center mt-4 lg:mt-0">ARCADE</h1>
          <p className="text-center text-slate-300 max-w-2xl mx-auto px-4 mt-5 mb-6 lg:mb-8">
            Play for real prizes: my projects as plushies, my skills as snacks, and pixels on a board that everybody shares.
          </p>

          <ul className="md:grid md:grid-cols-2 lg:grid-cols-6">
            {arcadeGames.map((game, i) => (
              <li key={game.slug} className="relative pb-6 pt-6 lg:p-0">
                <div className="lg:hidden absolute inset-x-0 bottom-0 h-20 arcade-carpet" aria-hidden="true" />
                <MachineLink
                  href={`/arcade/${game.slug}`}
                  className="group relative grid grid-cols-[144px_1fr] gap-x-5 px-4 lg:px-2 lg:grid-cols-1 lg:justify-items-center lg:text-center lg:h-full lg:grid-rows-[1fr_auto_auto]"
                >
                  <div className="order-2 lg:order-1 lg:mb-4 lg:flex lg:flex-col">
                    <h2 className="font-pixel text-sm lg:text-xs xl:text-sm leading-relaxed">
                      {game.title.split(" ").map((word) => (
                        <span key={word} className="inline-block mr-[1ch] last:mr-0 lg:block lg:mr-0">
                          {word}
                        </span>
                      ))}
                    </h2>
                    <p className="text-sm text-slate-300 text-balance mt-2">{game.description}</p>
                    <p className="font-pixel text-[10px] text-pixel-yellow mt-3 lg:mt-auto lg:pt-3">{game.price}</p>
                    <span className="lg:hidden inline-block mt-4 pixel-btn-primary">PLAY</span>
                  </div>
                  <div className="order-1 lg:order-2 arcade-machine" style={{ animationDelay: `${0.5 + i * 0.35}s` }}>
                    <Image
                      src={`/images/arcade/${game.slug}.png`}
                      alt=""
                      width={72}
                      height={104}
                      unoptimized
                      priority
                      className="image-rendering-pixel w-36 h-52 transition-transform duration-100 group-hover:-translate-y-2 group-active:translate-y-0"
                    />
                  </div>
                  <span className="order-3 hidden lg:inline-block mt-5 pixel-btn-primary">PLAY</span>
                </MachineLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-container relative grid gap-14 md:grid-cols-2 md:gap-16">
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
        <PrizeShelf shelf="plushies" title="YOUR PLUSHIES" prizes={plushies} />
        <PrizeShelf shelf="snacks" title="YOUR SNACKS" prizes={snacks} />
      </section>
    </>
  );
}
