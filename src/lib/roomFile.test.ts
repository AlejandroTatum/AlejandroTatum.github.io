import assert from "node:assert/strict";
import { test } from "node:test";
import { gzipSync } from "node:zlib";
import { unpackRoom } from "./roomFile.ts";

const room = Uint8Array.from([7, 0, 0, 0, 1, 2, 3]);
const own = (bytes: Uint8Array) => Uint8Array.from(bytes).buffer;

test("the room is unpacked when the server sends the file as it is", async () => {
  assert.deepEqual(new Uint8Array(await unpackRoom(own(gzipSync(room)))), room);
});

test("the room is left alone when the browser has already unpacked it", async () => {
  assert.deepEqual(new Uint8Array(await unpackRoom(own(room))), room);
});
