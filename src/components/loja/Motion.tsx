"use client";

import { useEffect } from "react";

/**
 * Starts the motion over the sections that the server already sent, and stops it on the way out.
 * The engine, with three.js, is downloaded apart: without it the page is still text and links.
 */
export function Motion() {
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    import("./engine/main")
      .then(({ start }) => {
        if (!gone) stop = start();
      })
      .catch((error: unknown) => console.warn("Without motion:", error));
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  return null;
}
