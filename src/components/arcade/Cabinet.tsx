import { cn } from "@/lib/utils";

const COLORS = {
  purple: { body: "#7c3aed", light: "#b99aff", dark: "#4c1d95", sign: "#1c0f3d", name: "#ffd166" },
  blue: { body: "#2563eb", light: "#7fb0ff", dark: "#1e3a8a", sign: "#0f172a", name: "#ffffff" },
  green: { body: "#16a34a", light: "#86efac", dark: "#14532d", sign: "#052e16", name: "#bef264" },
  yellow: { body: "#fbbf24", light: "#fde68a", dark: "#b45309", sign: "#b91c1c", name: "#ffffff" },
  white: { body: "#e2e8f0", light: "#ffffff", dark: "#94a3b8", sign: "#1a1c2c", name: "#ffffff" },
  pink: { body: "#ec4899", light: "#fbcfe8", dark: "#9d174d", sign: "#4a0d3a", name: "#fbcfe8" },
  orange: { body: "#f97316", light: "#fed7aa", dark: "#9a3412", sign: "#3b1206", name: "#fde68a" },
  beige: { body: "#d8c59b", light: "#f6ebcf", dark: "#a08a5c", sign: "#33261a", name: "#ffb454" },
  red: { body: "#dc2626", light: "#ff8080", dark: "#7f1d1d", sign: "#fff7ed", name: "#b91c1c" },
};

interface CabinetProps {
  color: keyof typeof COLORS;
  title: string;
  className?: string;
  /** Leave out the sign on a phone that is held sideways, where the game needs all the room */
  hideSign?: boolean;
  children: React.ReactNode;
}

/** The box of an arcade machine: a lit sign with the name, and the game under it. */
export default function Cabinet({ color, title, className, hideSign = false, children }: CabinetProps) {
  const c = COLORS[color];
  return (
    <div
      className={cn("mx-auto w-full border-3 border-[#1a1c2c] p-2 sm:p-3", className)}
      style={{
        backgroundColor: c.body,
        boxShadow: `inset 4px 4px 0 ${c.light}, inset -4px -4px 0 ${c.dark}, 8px 8px 0 rgba(0, 0, 0, 0.4)`,
      }}
    >
      <div
        className={cn("border-3 border-[#1a1c2c] mb-2 sm:mb-3", hideSign && "sideways:sr-only")}
        style={{ backgroundColor: c.sign }}
      >
        <div className="arcade-bulbs" aria-hidden="true" />
        <h1 className="font-pixel text-xs sm:text-base text-center py-1" style={{ color: c.name }}>
          {title}
        </h1>
        <div className="arcade-bulbs" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}
