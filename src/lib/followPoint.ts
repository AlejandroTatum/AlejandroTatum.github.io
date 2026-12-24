export type FollowedPoint = { x: number; y: number; target: Element | null };

/**
 * Calls `onPoint` with every place the mouse or a finger goes, in viewport pixels.
 * Fingers come from touch events, because the browser cancels pointer events as
 * soon as a touch scrolls. A lifted finger says nothing: like a mouse at rest,
 * it stays where it was.
 */
export function followPoint(onPoint: (point: FollowedPoint) => void, signal: AbortSignal): void {
  const tell = (at: { clientX: number; clientY: number }, target: EventTarget | null) =>
    onPoint({ x: at.clientX, y: at.clientY, target: target instanceof Element ? target : null });
  const byTouch = (event: TouchEvent) => {
    const finger = event.touches[0];
    // A touch event's own target is where the finger landed, not where it is now.
    if (finger) tell(finger, document.elementFromPoint(finger.clientX, finger.clientY));
  };
  const options = { passive: true, signal };
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch") tell(event, event.target);
  }, options);
  window.addEventListener("touchstart", byTouch, options);
  window.addEventListener("touchmove", byTouch, options);
}
