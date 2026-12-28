"use client";

import { useEffect } from "react";
import { start } from "./engine/main";
import { scrollCue } from "./engine/scroll-cue";

/**
 * Starts the motion over the sections that the server already sent, and stops it on the way out.
 * The engine, with three.js, is one more script of the page, so that its download starts with the HTML: nothing else here
 * needs the scripts, and without them the page is still text and links.
 */
export function Motion() {
  useEffect(() => start(), []);
  useEffect(() => scrollCue(), []);
  return null;
}
