"use client";

import Link from "next/link";
import { playSound } from "@/lib/arcade/sound";

/** The way to another machine. You hear it when the sound is on. */
export default function MachineLink(props: React.ComponentProps<typeof Link>) {
  return <Link {...props} onClick={() => playSound("start")} />;
}
