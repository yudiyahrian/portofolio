import type { Metadata } from "next";
import ArcadeRoom from "@/components/arcade/ArcadeRoom";
import HowToPlay from "@/components/arcade/HowToPlay";
import TicTacToe from "@/components/arcade/TicTacToe";

export const metadata: Metadata = {
  title: "Ultimate Tic-Tac-Toe",
  description:
    "Play Ultimate Tic-Tac-Toe in your browser, against the computer or with a friend. Nine boards inside one big board.",
};

export default function TicTacToePage() {
  return (
    <>
      <ArcadeRoom game="tic-tac-toe">
        <TicTacToe />
      </ArcadeRoom>
      <section className="section-container relative">
        <HowToPlay
          steps={[
            "Win a small board to claim it. Claim three boards in a row to win the game.",
            "The square you pick decides which board your opponent plays in next. Top left square, top left board.",
            "If that board is already finished, the next player can go anywhere.",
            "Beat the computer to earn coins: 1 on easy, 2 on normal, 3 on hard.",
          ]}
        >
          <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">
            I first made this game in 2024.{" "}
            <a
              href="https://github.com/yudiyahrian/ultimate-tic-tac-toe"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-pixel-blue"
            >
              See the original code on GitHub
            </a>
          </p>
        </HowToPlay>
      </section>
    </>
  );
}
