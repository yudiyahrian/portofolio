import type { Metadata } from "next";
import { plushies } from "@/data/arcade";
import ArcadeRoom from "@/components/arcade/ArcadeRoom";
import HowToPlay from "@/components/arcade/HowToPlay";
import PlushieMemory from "@/components/arcade/PlushieMemory";

export const metadata: Metadata = {
  title: "Plushie Memory",
  description:
    "Play Plushie Memory in your browser: open two capsules at a time and find the pairs. Every plushie is a project I built.",
};

export default function PlushieMemoryPage() {
  return (
    <>
      <ArcadeRoom game="plushie-memory">
        <PlushieMemory plushies={plushies} />
      </ArcadeRoom>
      <section className="section-container relative">
        <HowToPlay
          steps={[
            "Open two capsules. If the same plushie is in both, you found a pair. If not, they close again.",
            "Three coins lie ready. After 14 tries one of them falls, and after 19 another one. You get what is left.",
            `There are ${plushies.length} plushies, one for each of my projects. Every round takes eight of them.`,
          ]}
          keyboard="On a keyboard, move with the arrow keys and open a capsule with the space bar."
        />
      </section>
    </>
  );
}
