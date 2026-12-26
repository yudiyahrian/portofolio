import { cn } from "@/lib/utils";

const SHEETS = {
  plushies: { width: 20, height: 20, count: 19 },
  snacks: { width: 16, height: 20, count: 12 },
  coin: { width: 12, height: 12, count: 1 },
};

interface SpriteProps {
  sheet: keyof typeof SHEETS;
  index?: number;
  /** Whole numbers keep the pixels square */
  scale?: number;
  className?: string;
}

/** One drawing from public/images/arcade/<sheet>.png. Decorative: put the name in text next to it. */
export default function Sprite({ sheet, index = 0, scale = 2, className }: SpriteProps) {
  const { width, height, count } = SHEETS[sheet];
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block shrink-0 image-rendering-pixel", className)}
      style={{
        width: width * scale,
        height: height * scale,
        backgroundImage: `url(/images/arcade/${sheet}.png)`,
        backgroundSize: `${width * count * scale}px ${height * scale}px`,
        backgroundPosition: `${-index * width * scale}px 0`,
      }}
    />
  );
}
