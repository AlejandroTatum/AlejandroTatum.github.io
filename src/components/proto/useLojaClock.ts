"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

const TIME_ZONE = "America/Guayaquil";
/** Ecuador has no daylight saving time. */
const UTC_OFFSET_HOURS = -5;

export type LojaTime = {
  iso: string;
  date: string;
  time: string;
  /** The visitor's own clock, and how many hours it runs ahead of Loja. */
  localTime: string;
  hoursAhead: number;
};

/** Loja's date and time, ticking. Null until mounted, so server and client markup match. */
export function useLojaClock(locale: Locale): LojaTime | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!now) return null;
  const language = locale === "es" ? "es-EC" : "en-US";
  const format = (options: Intl.DateTimeFormatOptions, timeZone?: string) =>
    new Intl.DateTimeFormat(language, { ...options, timeZone }).format(now);
  const hourAndMinute = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" } as const;
  return {
    iso: now.toISOString(),
    date: format({ weekday: "short", day: "numeric", month: "short" }, TIME_ZONE),
    time: format(hourAndMinute, TIME_ZONE),
    localTime: format(hourAndMinute),
    hoursAhead: -now.getTimezoneOffset() / 60 - UTC_OFFSET_HOURS,
  };
}
