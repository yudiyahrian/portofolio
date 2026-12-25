import { cn } from "@/lib/utils";

interface ArrowProps {
  direction: "left" | "right";
  className?: string;
}

/** A pixel arrow head, sized by its height. */
export default function Arrow({ direction, className }: ArrowProps) {
  return (
    <svg
      viewBox="0 0 4 7"
      fill="currentColor"
      shapeRendering="crispEdges"
      className={cn("inline-block", direction === "right" && "-scale-x-100", className)}
      aria-hidden="true"
    >
      <path d="M3 0H4V7H3V6H2V5H1V4H0V3H1V2H2V1H3Z" />
    </svg>
  );
}
