import Image from "next/image";
import { arcadeGames, plushies, snacks } from "@/data/arcade";
import CoinCount from "@/components/arcade/CoinCount";
import MachineLink from "@/components/arcade/MachineLink";
import PrizeShelf from "@/components/arcade/PrizeShelf";
import SoundButton from "@/components/arcade/SoundButton";

interface LobbyProps {
  /** What there is to win */
  intro: string;
  /** Stands between the machines and the prizes */
  children?: React.ReactNode;
}

/** The hall with all machines, and the prizes that the visitor has won */
export default function Lobby({ intro, children }: LobbyProps) {
  return (
    <>
      <section className="dark relative mt-16 bg-dark-900 text-white border-b-3 border-dark-700 arcade-focus overflow-x-clip">
        <div className="absolute inset-0 bg-pixel-grid bg-size-[32px_32px]" aria-hidden="true" />

        <div className="relative max-w-6xl mx-auto lg:px-8 pt-4">
          <div className="flex justify-end gap-6 px-4 lg:px-0">
            <SoundButton />
            <CoinCount />
          </div>
          <h1 className="arcade-sign font-pixel text-4xl sm:text-6xl text-center mt-4 lg:mt-0">ARCADE</h1>
          <p className="text-center text-slate-300 max-w-2xl mx-auto px-4 mt-5 mb-6 md:mb-2">
            {intro}
          </p>

          <ul className="md:flex md:flex-wrap md:justify-center">
            {arcadeGames.map((game, i) => (
              <li key={game.slug} className="relative py-6 md:w-1/3 md:pt-8 lg:w-1/5">
                {/* On wide screens, one strip is as wide as the room, and everybody in the row stands on it */}
                <div
                  className="absolute inset-x-0 md:-inset-x-[100vw] bottom-0 h-20 md:h-34 arcade-carpet"
                  aria-hidden="true"
                />
                <MachineLink
                  href={`/arcade/${game.slug}`}
                  className="group relative z-1 grid grid-cols-[144px_1fr] gap-x-5 px-4 md:px-2 md:grid-cols-1 md:justify-items-center md:text-center md:h-full md:grid-rows-[1fr_auto_auto]"
                >
                  <div className="order-2 md:order-1 md:mb-4 md:flex md:flex-col">
                    <h2 className="font-pixel text-sm lg:text-xs xl:text-sm leading-relaxed">
                      {game.title.split(" ").map((word) => (
                        <span key={word} className="inline-block mr-[1ch] last:mr-0 md:block md:mr-0">
                          {word}
                        </span>
                      ))}
                    </h2>
                    <p className="text-sm text-slate-300 text-balance mt-2">{game.description}</p>
                    <p className="font-pixel text-[10px] text-pixel-yellow mt-3 md:mt-auto md:pt-3">{game.price}</p>
                    <span className="md:hidden inline-block mt-4 pixel-btn-primary">PLAY</span>
                  </div>
                  <div className="order-1 md:order-2 arcade-machine" style={{ animationDelay: `${0.4 + i * 0.25}s` }}>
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
                  <span className="order-3 hidden md:inline-block mt-5 pixel-btn-primary">PLAY</span>
                </MachineLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-container relative grid gap-14 md:grid-cols-2 md:gap-16">
        {children}
        <PrizeShelf shelf="plushies" title="YOUR PLUSHIES" prizes={plushies} />
        <PrizeShelf shelf="snacks" title="YOUR SNACKS" prizes={snacks} />
      </section>
    </>
  );
}
