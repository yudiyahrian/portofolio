import type { Metadata } from "next";
import { snacks } from "@/data/arcade";
import ArcadeRoom from "@/components/arcade/ArcadeRoom";
import HowToPlay from "@/components/arcade/HowToPlay";
import PrizeShelf from "@/components/arcade/PrizeShelf";
import VendingMachine from "@/components/arcade/VendingMachine";

export const metadata: Metadata = {
  title: "Vending Machine",
  description: "A vending machine that sells my skills. Pick a snack to see what I built with it.",
};

export default function VendingMachinePage() {
  return (
    <>
      <ArcadeRoom game="vending-machine">
        <VendingMachine snacks={snacks} />
      </ArcadeRoom>
      <section className="section-container relative grid gap-14 md:grid-cols-2 md:gap-16">
        <HowToPlay
          steps={[
            "Insert a coin, then pick a snack.",
            "Snacks get stuck sometimes. Bump the machine until yours falls.",
            "Take it from the tray to see which projects I used it in.",
            "Out of coins? The coin slot finds you some more.",
          ]}
          keyboard="On a keyboard you can type the code too, like B2."
        />
        <PrizeShelf shelf="snacks" title="YOUR SNACKS" prizes={snacks} />
      </section>
    </>
  );
}
