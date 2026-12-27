import { cn } from "@/lib/utils";

/** The keys of a row, each as what it types without and with Shift, between two blank ones of this width (0 is none) */
const ROWS: [left: number, keys: string, right: number][] = [
  [0, "`~1!2@3#4$5%6^7&8*9(0)-_=+", 2],
  [1.5, "qQwWeErRtTyYuUiIoOpP[{]}\\|", 0],
  [1.75, "aAsSdDfFgGhHjJkKlL;:'\"", 2.25],
  [2.25, "zZxXcCvVbBnNmM,<.>/?", 2.75],
];
const SHIFT = 3; // the row between the two Shift keys
const SPACE = "  ";

interface KeyboardProps {
  /** The character that comes next: its key lights up */
  next?: string;
  /** The character that is held down */
  pressed: string | null;
  isWrong: boolean;
  /** Gets both characters of the key: without Shift and with it */
  onPress: (pair: string) => void;
}

/** A drawn keyboard. It moves along with the real one and can be clicked too. */
export default function Keyboard({ next, pressed, isWrong, onPress }: KeyboardProps) {
  const needsShift = !!next && ROWS.some(([, keys]) => pairsOf(keys).some(([, shifted]) => shifted === next));

  function press(event: React.PointerEvent) {
    const pair = (event.target as Element).closest<HTMLElement>("[data-pair]")?.dataset.pair;
    if (pair && event.button === 0) onPress(pair);
  }

  const stateOf = (pair: string) =>
    cn(
      "typer-key",
      !!next && pair.includes(next) && "typer-key-next",
      !!pressed && pair.includes(pressed) && (isWrong ? "typer-key-down typer-key-wrong" : "typer-key-down"),
    );

  return (
    <div aria-hidden="true" onPointerDown={press} className="flex flex-col gap-[3px] touch-manipulation">
      {ROWS.map(([left, keys, right], row) => {
        const blank = cn("typer-key typer-key-blank", row === SHIFT && needsShift && "typer-key-next");
        return (
          <div key={row} className="flex gap-[3px]">
            {left > 0 && <span className={blank} style={{ flexGrow: left }} />}
            {pairsOf(keys).map((pair) => (
              <span key={pair} data-pair={pair} className={stateOf(pair)}>
                {/[a-z]/.test(pair) ? (
                  pair[1]
                ) : (
                  <>
                    <span className="max-sm:hidden">{pair[1]}</span>
                    <span>{pair[0]}</span>
                  </>
                )}
              </span>
            ))}
            {right > 0 && <span className={blank} style={{ flexGrow: right }} />}
          </div>
        );
      })}
      <div className="flex w-1/2 mx-auto">
        <span data-pair={SPACE} className={stateOf(SPACE)} />
      </div>
    </div>
  );
}

const pairsOf = (keys: string) => keys.match(/../g) ?? [];
