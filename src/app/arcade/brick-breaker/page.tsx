import type { Metadata } from "next";
import { brickLevels } from "@/data/brickBreaker";
import ArcadeRoom from "@/components/arcade/ArcadeRoom";
import BrickBreaker from "@/components/arcade/BrickBreaker";
import HowToPlay from "@/components/arcade/HowToPlay";

export const metadata: Metadata = {
  title: "Brick Breaker",
  description:
    "Play Brick Breaker in your browser: break walls that are made of my skills and free the five projects behind them.",
};

export default function BrickBreakerPage() {
  return (
    <>
      <ArcadeRoom game="brick-breaker">
        <BrickBreaker levels={brickLevels} />
      </ArcadeRoom>
      <section className="section-container relative">
        <HowToPlay
          steps={[
            "Break a hole into the wall and hit the cage three times. That frees the project, and you get a coin.",
            "Move the paddle with the mouse, or drag anywhere on the machine. The end of the paddle sends the ball to the side.",
            "White bricks let out another ball. Gray ones need two hits.",
            "You have three balls in every level. The five levels go from an early project to my newest one, and the bricks are the skills I used.",
          ]}
          keyboard="On a keyboard, move with the arrow keys and pause with Esc."
        />
      </section>
    </>
  );
}
