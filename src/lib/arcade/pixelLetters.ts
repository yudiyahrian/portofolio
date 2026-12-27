/** Capital letters that are only five pixels high, for names on small things. One string per letter, row by row. */
const LETTERS: Record<string, string> = {
  A: ".X. X.X XXX X.X X.X",
  B: "XX. X.X XX. X.X XX.",
  C: ".XX X.. X.. X.. .XX",
  D: "XX. X.X X.X X.X XX.",
  E: "XXX X.. XX. X.. XXX",
  F: "XXX X.. XX. X.. X..",
  G: ".XX X.. X.X X.X .XX",
  H: "X.X X.X XXX X.X X.X",
  I: "X X X X X",
  J: "..X ..X ..X X.X .X.",
  K: "X.X X.X XX. X.X X.X",
  L: "X.. X.. X.. X.. XXX",
  M: "X...X XX.XX X.X.X X...X X...X",
  N: "X..X XX.X X.XX X..X X..X",
  O: "XXX X.X X.X X.X XXX",
  P: "XXX X.X XXX X.. X..",
  Q: "XXXX X..X X..X X.XX XXXX",
  R: "XX. X.X XX. X.X X.X",
  S: ".XX X.. .X. ..X XX.",
  T: "XXX .X. .X. .X. .X.",
  U: "X.X X.X X.X X.X XXX",
  V: "X.X X.X X.X X.X .X.",
  W: "X...X X...X X.X.X XX.XX X...X",
  X: "X.X X.X .X. X.X X.X",
  Y: "X.X X.X .X. .X. .X.",
  Z: "XXX ..X .X. X.. XXX",
  ".": ". . . . X",
  " ": ".. .. .. .. ..",
};

const shapes = new Map(Object.entries(LETTERS).map(([letter, rows]) => [letter, rows.split(" ")]));

export const LETTER_HEIGHT = 5;

/** Every letter of the text that can be drawn, with its place */
function* lettersOf(text: string) {
  let x = 0;
  for (const letter of text.toUpperCase()) {
    const rows = shapes.get(letter);
    if (!rows) continue;
    yield { rows, x };
    x += rows[0].length + 1;
  }
}

export function widthOfLetters(text: string): number {
  let width = 0;
  for (const { rows, x } of lettersOf(text)) width = x + rows[0].length;
  return width;
}

/** Fills a square for every pixel of the text. */
export function drawLetters(ctx: CanvasRenderingContext2D, text: string, left: number, top: number) {
  for (const { rows, x } of lettersOf(text)) {
    rows.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "X") ctx.fillRect(left + x + i, top + y, 1, 1);
    });
  }
}
