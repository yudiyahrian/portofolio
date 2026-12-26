import type { Metadata } from "next";
import { codePieces } from "@/data/bugSquash";
import ArcadeRoom from "@/components/arcade/ArcadeRoom";
import BugSquash from "@/components/arcade/BugSquash";
import HowToPlay from "@/components/arcade/HowToPlay";

export const metadata: Metadata = {
  title: "Bug Squash",
  description:
    "Play Bug Squash in your browser: for 30 seconds, bugs crawl over real code from my projects. Tap them, but leave the good code alone.",
};

export default function BugSquashPage() {
  return (
    <>
      <ArcadeRoom game="bug-squash">
        <BugSquash pieces={codePieces} />
      </ArcadeRoom>
      <section className="section-container relative">
        <HowToPlay
          steps={[
            "For 30 seconds, bugs crawl over real code from my projects. Tap them before they hide.",
            "Leave the good code alone. Every line you hit without a bug in it costs you one.",
            "Race conditions always come in twos. A heisenbug vanishes every now and then, but it's still there.",
            "10 bugs pay one coin, 20 pay two and 30 pay three.",
          ]}
          keyboard="On a keyboard, press the number of the line that the bug is in."
        />
      </section>
    </>
  );
}
