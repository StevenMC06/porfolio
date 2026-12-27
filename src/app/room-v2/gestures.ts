import { zoomLimits, type Look } from "./camera";

// Pinch to zoom and drag to move around the overview. Touch only: a mouse has
// room to spare, and one-finger taps still select objects.
export function attachGestures(element: HTMLElement, look: Look, enabled: () => boolean, changed: () => void) {
  const fingers = new Map<number, { x: number; y: number }>();

  function measure() {
    const [a, b = a] = [...fingers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, gap: Math.hypot(a.x - b.x, a.y - b.y) };
  }
  function down(event: PointerEvent) {
    if (event.pointerType !== "touch" || fingers.size === 2) return;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }
  function move(event: PointerEvent) {
    const finger = fingers.get(event.pointerId);
    if (!finger) return;
    const before = measure();
    finger.x = event.clientX;
    finger.y = event.clientY;
    if (!enabled()) return;
    const after = measure();
    const box = element.getBoundingClientRect();
    const previous = look.zoom;
    if (before.gap && after.gap) {
      look.zoom = Math.min(zoomLimits[1], Math.max(zoomLimits[0], look.zoom * after.gap / before.gap));
    }
    // Keep whatever is between the fingers underneath them. Offsets are in
    // overview pixels from the center, so they survive a zoom unchanged.
    const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    const reachX = box.width / 2 * (1 - 1 / look.zoom), reachY = box.height / 2 * (1 - 1 / look.zoom);
    look.x = Math.min(reachX, Math.max(-reachX, look.x + (before.x - cx) / previous - (after.x - cx) / look.zoom));
    look.y = Math.min(reachY, Math.max(-reachY, look.y + (before.y - cy) / previous - (after.y - cy) / look.zoom));
    changed();
  }
  function up(event: PointerEvent) {
    fingers.delete(event.pointerId);
  }

  element.addEventListener("pointerdown", down);
  // On window, so a finger that slides onto a button is still tracked.
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  return () => {
    element.removeEventListener("pointerdown", down);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
}
