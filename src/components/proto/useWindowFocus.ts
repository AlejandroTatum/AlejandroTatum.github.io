"use client";

import { useEffect } from "react";
import type { Locale } from "@/lib/i18n";

const WINDOW = ".workspace .tui-window";

function focusWindow(target: Element | null | undefined): void {
  if (!target || target.hasAttribute("data-focused")) return;
  document.querySelectorAll(`${WINDOW}[data-focused]`).forEach((el) => el.removeAttribute("data-focused"));
  target.setAttribute("data-focused", "");
}

/**
 * niri's focus-follows-mouse: one window holds the focus ring at a time. The
 * pointer or keyboard focus moves it, and it stays on the last window. Entering
 * a workspace that does not hold it hands it to that workspace's first window.
 */
export function useWindowFocus(active: string, locale: Locale): void {
  useEffect(() => {
    const follow = (event: Event) => {
      if (event.target instanceof Element) focusWindow(event.target.closest(WINDOW));
    };
    document.addEventListener("pointerover", follow, { passive: true });
    document.addEventListener("focusin", follow);
    return () => {
      document.removeEventListener("pointerover", follow);
      document.removeEventListener("focusin", follow);
    };
  }, []);

  // Switching language remounts the sections, so the ring has to be placed again.
  useEffect(() => {
    const workspace = document.getElementById(active);
    if (workspace?.querySelector("[data-focused]")) return;
    focusWindow(workspace?.querySelector(".tui-window"));
  }, [active, locale]);
}
