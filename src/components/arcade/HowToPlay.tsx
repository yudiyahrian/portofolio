import { cn } from "@/lib/utils";

interface HowToPlayProps {
  steps: string[];
  /** Only shown on wide screens */
  keyboard?: string;
  children?: React.ReactNode;
}

export default function HowToPlay({ steps, keyboard, children }: HowToPlayProps) {
  return (
    <div>
      <h2 className="font-pixel text-xs text-dark-900 dark:text-white mb-4">HOW TO PLAY</h2>
      <ul className="space-y-3 text-slate-600 dark:text-slate-300 max-w-prose">
        {[...steps, ...(keyboard ? [keyboard] : [])].map((step) => (
          <li key={step} className={cn("gap-3", step === keyboard ? "hidden lg:flex" : "flex")}>
            <span className="mt-2 w-2 h-2 shrink-0 bg-pixel-blue" aria-hidden="true" />
            {step}
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}
