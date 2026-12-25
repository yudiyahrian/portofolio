import { OPPONENTS, type Opponent } from "@/lib/arcade/opponents";
import { playSound } from "@/lib/arcade/sound";
import { cn } from "@/lib/utils";

interface OpponentPickerProps {
  value: Opponent;
  onChange: (opponent: Opponent) => void;
  /** Two players need a keyboard for this game: don't offer it on a touch screen */
  keyboardForTwo?: boolean;
}

export default function OpponentPicker({ value, onChange, keyboardForTwo = false }: OpponentPickerProps) {
  return (
    <fieldset
      className={cn(
        "grid grid-cols-4 border-3 border-[#1a1c2c] bg-[#0f172a]",
        keyboardForTwo && "pointer-coarse:grid-cols-3",
      )}
    >
      <legend className="sr-only">Opponent</legend>
      {OPPONENTS.map((o) => (
        <label
          key={o.id}
          className={cn("cursor-pointer", keyboardForTwo && o.id === "friend" && "pointer-coarse:hidden")}
        >
          <input
            type="radio"
            name="opponent"
            className="peer sr-only"
            checked={value === o.id}
            onChange={() => {
              playSound("blip");
              onChange(o.id);
            }}
          />
          <span
            className={cn(
              "flex h-full min-h-11 items-center justify-center text-center font-mono text-xs px-1",
              "peer-focus-visible:outline-3 peer-focus-visible:outline-white",
              value === o.id ? "bg-pixel-yellow text-[#1a1c2c] font-bold" : "text-slate-300 hover:text-white",
            )}
          >
            {o.label}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
