"use client";

import Link from "next/link";
import type { Prize } from "@/data/arcade";
import { useArcadeSave } from "@/lib/arcade/store";
import { cn } from "@/lib/utils";
import Sprite from "@/components/arcade/Sprite";

interface PrizeShelfProps {
  shelf: "plushies" | "snacks";
  title: string;
  prizes: (Prize & { href?: string })[];
  className?: string;
}

/** Everything you can win. What you don't have yet is only a shadow. */
export default function PrizeShelf({ shelf, title, prizes, className }: PrizeShelfProps) {
  const owned = useArcadeSave()[shelf];
  const count = prizes.filter((prize) => owned.includes(prize.id)).length;

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 className="font-pixel text-xs text-dark-900 dark:text-white">{title}</h2>
        <p className="font-mono text-sm text-slate-600 dark:text-slate-300">
          {count} of {prizes.length}
        </p>
      </div>
      <ul className="grid grid-cols-4 gap-x-3 gap-y-4">
        {prizes.map((prize) => {
          const has = owned.includes(prize.id);
          const picture = (
            <span className="flex justify-center items-end h-14 border-b-3 border-dark-600 dark:border-slate-500">
              <Sprite sheet={shelf} index={prize.sprite} className={cn(!has && "arcade-shadow")} />
            </span>
          );
          return (
            <li key={prize.id} className="text-center text-xs leading-tight text-slate-600 dark:text-slate-300">
              {has && prize.href ? (
                <Link href={prize.href} className="block hover:text-pixel-blue transition-colors">
                  {picture}
                  <span className="block pt-2">{prize.name}</span>
                </Link>
              ) : (
                <>
                  {picture}
                  <span className="block pt-2">
                    {has ? (
                      prize.name
                    ) : (
                      <>
                        <span aria-hidden="true">?</span>
                        <span className="sr-only">Not won yet</span>
                      </>
                    )}
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
