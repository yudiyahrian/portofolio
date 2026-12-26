import { shortName } from "@/data/arcade";
import { getProjectBySlug } from "@/data/projects";

export interface CodePiece {
  file: string;
  lines: string[];
  project: { name: string; href: string };
}

/** Nine lines of real code each, for the bugs to walk over. */
const PIECES = [
  {
    project: "maze-race",
    file: "search.rs",
    lines: [
      "fn walk_back(&self, grid: &Grid) -> Route {",
      "    let mut tiles = vec![grid.goal()];",
      "    let mut at = grid.goal();",
      "    while at != grid.start() {",
      "        at = self.came_from[at];",
      "        tiles.push(at);",
      "    }",
      "    tiles.reverse();",
      "    let cost = tiles[1..].iter().filter_map(|&tile| grid.tile(tile).cost()).sum();",
    ],
  },
  {
    project: "mergeboard",
    file: "board.dart",
    lines: [
      "bool animate(double seconds) {",
      "  glow.updateAll((_, light) => light - seconds / 1.4);",
      "  glow.removeWhere((_, light) => light <= 0);",
      "  var moves = glow.isNotEmpty;",
      "  for (final person in people.values) {",
      "    if (person.follow(seconds)) moves = true;",
      "  }",
      "  return moves;",
      "}",
    ],
  },
  {
    project: "web-fighting-game",
    file: "index.js",
    lines: [
      "window.addEventListener('keydown', (event) => {",
      "    if (!player.dead) {",
      "        switch (event.key) {",
      "            case 'd':",
      "                keys.d.pressed = true",
      "                player.lastKey = 'd'",
      "                break",
      "            case 'a':",
      "                keys.a.pressed = true",
    ],
  },
  {
    project: "spart",
    file: "invoices.ts",
    lines: [
      "for (const line of lines) {",
      "  const product = stock.find((p) => p.id === line.productId);",
      "  if (!product) continue;",
      "  if (line.quantity > product.stock) {",
      "    throw new UserError(",
      '      `Stok ${product.name} tidak cukup. Tersisa ${product.stock} ${product.unit ?? ""}`.trim(),',
      "    );",
      "  }",
      "  await moveStock(",
    ],
  },
];

export const codePieces: CodePiece[] = PIECES.flatMap(({ project: slug, ...piece }) => {
  const project = getProjectBySlug(slug);
  return project ? [{ ...piece, project: { name: shortName(project.title), href: `/projects/${slug}` } }] : [];
});
