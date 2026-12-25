interface YaIconProps {
  size?: number;
  className?: string;
}

/** The YA monogram from the site icon (public/android-chrome-512x512.png) as a sharp vector. */
export default function YaIcon({ size = 20, className }: YaIconProps) {
  return (
    <svg
      viewBox="16 36 476 476"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M459 104H391L253.5 340 217 280 191 336 227 394V512H285V396L332 316 400 490H468L370 252Z" />
      <path d="M226 36H279L328 158V166L297 219 252.5 112 105 490H41L138 252 53 104H115L164 184Z" />
    </svg>
  );
}
