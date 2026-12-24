import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { followPoint, type FollowedPoint } from "./followPoint.ts";

/** The little of a page that followPoint uses: "title" on the left, "room" from x = 100 on. */
class FakeElement extends EventTarget {
  name: string;
  constructor(name: string) {
    super();
    this.name = name;
  }
}
const title = new FakeElement("title");
const room = new FakeElement("room");
const page = new EventTarget();
Object.assign(globalThis, {
  Element: FakeElement,
  window: page,
  document: { elementFromPoint: (x: number) => (x < 0 ? null : x < 100 ? title : room) },
});

let seen: FollowedPoint[];
let listeners: AbortController;

beforeEach(() => {
  listeners?.abort();
  listeners = new AbortController();
  seen = [];
  followPoint((point) => seen.push(point), listeners.signal);
});

/** An event that started on `target`, as the browser would bubble it up to the window. */
function send(type: string, target: FakeElement, fields: object) {
  const event = Object.assign(new Event(type), fields);
  Object.defineProperty(event, "target", { value: target });
  page.dispatchEvent(event);
}
const finger = (clientX: number, clientY = 5) => ({ clientX, clientY });

test("a mouse tells where it is and what it is on", () => {
  send("pointermove", room, { pointerType: "mouse", ...finger(120) });
  assert.deepEqual(seen, [{ x: 120, y: 5, target: room }]);
});

test("a finger is told once, by its touch events", () => {
  send("pointermove", room, { pointerType: "touch", ...finger(120) });
  assert.deepEqual(seen, []);
  send("touchstart", room, { touches: [finger(120)] });
  assert.deepEqual(seen, [{ x: 120, y: 5, target: room }]);
});

test("a finger dragged onto the room is on the room, not where it started", () => {
  send("touchstart", title, { touches: [finger(50)] });
  send("touchmove", title, { touches: [finger(150)] });
  assert.deepEqual(seen.map(({ target }) => target), [title, room]);
});

test("with two fingers, the place and the element belong to the same one", () => {
  send("touchstart", room, { touches: [finger(50), finger(150)] });
  assert.deepEqual(seen, [{ x: 50, y: 5, target: title }]);
});

test("a lifted finger says nothing", () => {
  send("touchend", room, { touches: [] });
  assert.deepEqual(seen, []);
});

test("nothing is told after the signal aborts", () => {
  listeners.abort();
  send("pointermove", room, { pointerType: "mouse", ...finger(120) });
  send("touchmove", room, { touches: [finger(120)] });
  assert.deepEqual(seen, []);
});
