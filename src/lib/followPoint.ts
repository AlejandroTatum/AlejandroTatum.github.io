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
    if (event.touches[0]) tell(event.touches[0], event.target);
  };
  const options = { passive: true, signal };
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch") tell(event, event.target);
  }, options);
  window.addEventListener("touchstart", byTouch, options);
  window.addEventListener("touchmove", byTouch, options);
}
