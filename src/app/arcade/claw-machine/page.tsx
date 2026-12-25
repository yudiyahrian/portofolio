import type { Metadata } from "next";
import { plushies } from "@/data/arcade";
import ArcadeRoom from "@/components/arcade/ArcadeRoom";
import ClawMachine from "@/components/arcade/ClawMachine";
import HowToPlay from "@/components/arcade/HowToPlay";
import PrizeShelf from "@/components/arcade/PrizeShelf";

export const metadata: Metadata = {
  title: "Claw Machine",
  description: "A claw machine you can play in your browser. Every plushie inside is a project I built.",
};

export default function ClawMachinePage() {
  return (
    <>
      <ArcadeRoom game="claw-machine">
        <ClawMachine plushies={plushies} />
      </ArcadeRoom>
      <section className="section-container relative grid gap-14 md:grid-cols-2 md:gap-16">
        <HowToPlay
          steps={[
            "Press start, hold the arrows to move the claw, then press drop.",
            "Let the claw stop swinging first, and aim for the middle of a plushie. A bad grip slips.",
            "Out of coins? The start button finds you some more.",
          ]}
          keyboard="On a keyboard, move with the left and right arrows and drop with the space bar."
        />
        <PrizeShelf shelf="plushies" title="YOUR PLUSHIES" prizes={plushies} />
      </section>
    </>
  );
}
