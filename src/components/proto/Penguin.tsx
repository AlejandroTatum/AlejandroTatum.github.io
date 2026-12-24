"use client";

import { useState } from "react";
import { useLojaClock } from "@/components/proto/useLojaClock";
import type { Locale } from "@/lib/i18n";

type Mood = "morning" | "coffee" | "wave" | "night";

/** Alejandro's terminal mascot keeps his hours. */
function moodAt(hour: number): Mood {
  if (hour >= 22 || hour < 6) return "night";
  if (hour < 12) return "morning";
  return hour < 19 ? "coffee" : "wave";
}

/** The penguin that greets him in his own terminal. It breathes, and waves back when touched. */
export function Penguin({ locale, mood, className }: { locale: Locale; mood?: Mood; className?: string }) {
  const clock = useLojaClock(locale);
  const [waving, setWaving] = useState(false);
  const own = mood ?? (clock ? moodAt(Number(clock.time.slice(0, 2))) : "wave");
  const shown = waving ? (own === "wave" ? "morning" : "wave") : own;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/penguin/${shown}.webp`}
      width={415}
      height={540}
      alt=""
      decoding="async"
      className={className ? `penguin ${className}` : "penguin"}
      onPointerEnter={() => setWaving(true)}
      onPointerLeave={() => setWaving(false)}
    />
  );
}
