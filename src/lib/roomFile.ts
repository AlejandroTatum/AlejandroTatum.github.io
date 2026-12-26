/** Unpacks room.bin.gz. Some servers label .gz files as an encoding, and then the browser has already unpacked it. */
export async function unpackRoom(file: ArrayBuffer): Promise<ArrayBuffer> {
  const isPacked = new Uint8Array(file, 0, 2).join() === "31,139";
  if (!isPacked) return file;
  return new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

/** The baked room (scripts/room/), which both homes draw. */
export async function downloadRoom(): Promise<ArrayBuffer> {
  const response = await fetch("/room.bin.gz");
  if (!response.ok) throw new Error(`room.bin.gz: ${response.status}`);
  return unpackRoom(await response.arrayBuffer());
}
