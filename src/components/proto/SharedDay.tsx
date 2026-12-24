"use client";

import { useLojaClock } from "@/components/proto/useLojaClock";
import type { Locale } from "@/lib/i18n";

const OPENS = 9;
const CLOSES = 18;
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

const dayCopy = {
  en: {
    here: "Loja",
    you: "you",
    same: "Same time as yours",
    apart: (hours: number) => `${Math.abs(hours)} h ${hours > 0 ? "behind" : "ahead of"} you`,
    shared: (hours: number) => (hours === 0 ? "no office hours in common" : `${hours} office hours in common`),
  },
  es: {
    here: "Loja",
    you: "tú",
    same: "La misma hora que tú",
    apart: (hours: number) => `${Math.abs(hours)} h ${hours > 0 ? "antes" : "después"} que tú`,
    shared: (hours: number) => (hours === 0 ? "sin horas de oficina en común" : `${hours} horas de oficina en común`),
  },
} as const;

const isOffice = (hour: number) => hour >= OPENS && hour < CLOSES;

/** His clock, and how much of a 9 to 18 day overlaps with the visitor's. */
export function SharedDay({ locale }: { locale: Locale }) {
  const t = dayCopy[locale];
  const clock = useLojaClock(locale);
  const ahead = clock?.hoursAhead ?? 0;
  const now = clock ? Number(clock.time.slice(0, 2)) : -1;
  const theirs = (hour: number) => (((hour + Math.round(ahead)) % 24) + 24) % 24;
  const shared = HOURS.filter((hour) => isOffice(hour) && isOffice(theirs(hour))).length;

  return (
    <div className="tui-body day">
      <p className="day-time">{clock?.time ?? "--:--"}</p>
      <p className="day-apart">{clock ? (ahead === 0 ? t.same : t.apart(ahead)) : " "}</p>
      <div className="day-strips" aria-hidden="true">
        {[t.here, t.you].map((who, row) => (
          <div key={who}>
            <span>{who}</span>
            {HOURS.map((hour) => (
              <i
                key={hour}
                data-office={isOffice(row === 0 ? hour : theirs(hour)) ? "" : undefined}
                data-shared={isOffice(hour) && isOffice(theirs(hour)) ? "" : undefined}
                data-now={hour === now ? "" : undefined}
              />
            ))}
          </div>
        ))}
      </div>
      <p className="day-shared">{clock ? t.shared(shared) : " "}</p>
    </div>
  );
}
