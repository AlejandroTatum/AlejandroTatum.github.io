"use client";

import { useLojaClock } from "@/components/proto/useLojaClock";
import type { Locale } from "@/lib/i18n";

const clockCopy = {
  en: {
    zone: "Loja, Ecuador · UTC−5",
    same: "same time as you",
    yours: (time: string, hours: string) => `your time ${time} · ${hours} h`,
  },
  es: {
    zone: "Loja, Ecuador · UTC−5",
    same: "la misma hora que tú",
    yours: (time: string, hours: string) => `tu hora ${time} · ${hours} h`,
  },
} as const;

/** The desktop clock: his time, and how far the visitor is from it. */
export function LojaClock({ locale }: { locale: Locale }) {
  const clock = useLojaClock(locale);
  const t = clockCopy[locale];
  const distance = clock?.hoursAhead ?? 0;

  return (
    <div className="tui-body loja-clock">
      <p className="loja-clock-time">{clock?.time ?? "--:--"}</p>
      <p>{t.zone}</p>
      <p className="loja-clock-yours">
        {clock ? (distance === 0 ? t.same : t.yours(clock.localTime, `${distance > 0 ? "+" : "−"}${Math.abs(distance)}`)) : " "}
      </p>
    </div>
  );
}
