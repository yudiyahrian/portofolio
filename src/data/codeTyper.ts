import { withProject } from "@/data/bugSquash";

/** Real lines from my projects that are good to type: at most 39 characters wide, and only what is on every keyboard. */
export const typerPieces = withProject([
  {
    project: "shader-loom",
    file: "eval.rs",
    lines: [
      "if distance < first {",
      "    second = first;",
      "    first = distance;",
      "} else {",
      "    second = second.min(distance);",
      "}",
    ],
  },
  {
    project: "mergeboard",
    file: "tools.dart",
    lines: [
      "case Tool.pen:",
      "  return Draw(board, color, at);",
      "case Tool.eraser:",
      "  return Erase(board, reach)..move(at);",
    ],
  },
  {
    project: "grainbox",
    file: "scene.rs",
    lines: [
      "let x = center + away * width;",
      "let ground = slope(x);",
      "if ground > sea {",
      "    pen.tree(x, ground, size * unit);",
      "}",
    ],
  },
  {
    project: "spart",
    file: "utils.ts",
    lines: [
      'case "oil_change":',
      '  return "Ganti Oli";',
      'case "periodic_service":',
      '  return "Servis Berkala";',
    ],
  },
  {
    project: "stepwave",
    file: "app.rs",
    lines: [
      "let painter = ui.painter();",
      "let track = self.track;",
      "let color = theme::candy(track);",
      "let count = track.values();",
    ],
  },
  {
    project: "weathery",
    file: "home.dart",
    lines: [
      "color: textWhite,",
      "fontFamily: 'Russo One',",
      "fontWeight: FontWeight.normal,",
      "fontSize: 25,",
      "decoration: TextDecoration.none,",
    ],
  },
  {
    project: "web-fighting-game",
    file: "index.js",
    lines: [
      "case 'ArrowRight':",
      "    keys.ArrowRight.pressed = true",
      "    enemy.lastKey = 'ArrowRight'",
      "    break",
    ],
  },
  {
    project: "breadit",
    file: "page.tsx",
    lines: [
      "export interface formValues {",
      "  name: string;",
      "  description: string;",
      "  image: string | File;",
      "  bannerImage: string | File;",
      "}",
    ],
  },
  {
    project: "dimeboard",
    file: "stage.ts",
    lines: [
      "const { camera } = this.desk;",
      "const { left, top, side } = this.base;",
      "const scale = side / SIZE;",
      "const zoom = camera.scale / scale;",
    ],
  },
  {
    project: "maze-race",
    file: "app.rs",
    lines: [
      "fn back_to_start(&mut self) {",
      "    self.race = Race::new(&self.grid);",
      "    self.phase = Phase::Ready;",
      "    self.walked = [0.0; 3];",
      "    self.due = 0.0;",
      "}",
    ],
  },
]);
