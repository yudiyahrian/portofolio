import type { Metadata } from "next";
import Link from "next/link";
import ArcadeRoom from "@/components/arcade/ArcadeRoom";
import HowToPlay from "@/components/arcade/HowToPlay";
import SamuraiDuel from "@/components/arcade/SamuraiDuel";
import { projectPage } from "@/data/projects";

export const metadata: Metadata = {
  title: "Samurai Duel",
  description:
    "Play Samurai Duel in your browser: a small fighting game with two swords, against the computer or with a friend on the same keyboard.",
};

const outside = { target: "_blank", rel: "noopener noreferrer", className: "underline hover:text-pixel-blue" };

export default function SamuraiDuelPage() {
  return (
    <>
      <ArcadeRoom game="samurai-duel" wide>
        <SamuraiDuel />
      </ArcadeRoom>
      <section className="section-container relative">
        <HowToPlay
          steps={[
            "Five hits win a round, and two rounds win the match.",
            "A swing that misses leaves you open. Step back, let the other one miss, then strike.",
            "When both swords swing at the same moment, they bounce off each other.",
            "Beat the computer to earn coins: 1 on easy, 2 on normal, 3 on hard.",
          ]}
          keyboard="On a keyboard, move with A and D, jump with W and attack with the space bar, or use the arrow keys. With 2 players, blue has the arrow keys: up to jump, down to attack. Escape stops the fight."
        >
          <p className="mt-6 text-sm text-slate-600 dark:text-slate-400 max-w-prose">
            This is my{" "}
            <Link href={projectPage("web-fighting-game")} className="underline hover:text-pixel-blue">
              Web Fighting Game
            </Link>
            , rebuilt for the arcade with a computer opponent and touch controls.{" "}
            <a href="https://github.com/yudiyahrian/web-fighting-game" {...outside}>
              See the original code on GitHub
            </a>
            . The fighters were drawn by{" "}
            <a href="https://luizmelo.itch.io" {...outside}>
              LuizMelo
            </a>
            .
          </p>
        </HowToPlay>
      </section>
    </>
  );
}
