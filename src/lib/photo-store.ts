import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";

// Photos go to a private Vercel Blob store when one is connected, otherwise to a local folder.
// Ids are random and unguessable: having the wish link is what grants access.
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const folder = path.join(process.cwd(), ".data", "photos");
const blobPath = (id: string) => `photos/${id}.jpg`;

export async function savePhoto(bytes: Buffer): Promise<string> {
  const id = randomBytes(12).toString("hex");
  if (useBlob) {
    await put(blobPath(id), bytes, { access: "private", contentType: "image/jpeg" });
  } else {
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, `${id}.jpg`), bytes, { flag: "wx" });
  }
  return id;
}

/** `id` must already match PHOTO_ID. */
export async function loadPhoto(id: string): Promise<BodyInit | null> {
  if (useBlob) {
    const found = await get(blobPath(id), { access: "private" });
    return found?.statusCode === 200 ? found.stream : null;
  }
  try {
    return new Uint8Array(await readFile(path.join(folder, `${id}.jpg`)));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
