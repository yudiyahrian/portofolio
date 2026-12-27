import type { Metadata } from "next";
import { typerPieces } from "@/data/codeTyper";
import ArcadeRoom from "@/components/arcade/ArcadeRoom";
import CodeTyper from "@/components/arcade/CodeTyper";
import HowToPlay from "@/components/arcade/HowToPlay";

export const metadata: Metadata = {
  title: "Code Typer",
  description:
    "Play Code Typer in your browser: type real lines of code from my projects against the clock, or tap the pieces in the right order.",
};

export default function CodeTyperPage() {
  return (
    <>
      <ArcadeRoom game="code-typer">
        <CodeTyper pieces={typerPieces} />
      </ArcadeRoom>
      <section className="section-container relative">
        <HowToPlay
          steps={[
            "Type the lines on the screen exactly as they are. Spaces at the start of a line come by themselves.",
            "Without a keyboard, tap the pieces of the code in the right order. After a wrong one, the keys sleep for a moment.",
            "Three coins lie ready, and two of them fall when time runs out. The faster you are, the more you get.",
            "The code is real. Every round takes a few lines from another project.",
          ]}
          keyboard="Pick “Tap it” if you don't like typing."
        />
      </section>
    </>
  );
}
