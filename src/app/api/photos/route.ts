import { isMaker } from "@/lib/maker-access";
import { savePhoto } from "@/lib/photo-store";

// The browser shrinks photos first, so real uploads are far below this.
const MAX_BYTES = 3 * 1024 * 1024;

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail(403, "Uploads only work from this site.");
  if (!(await isMaker())) return fail(401, "Refresh the page and enter your key again.");
  if (Number(request.headers.get("content-length")) > MAX_BYTES)
    return fail(413, "That photo is too big.");

  // Count while reading: content-length can be missing or wrong.
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  for (let part = await reader?.read(); part && !part.done; part = await reader?.read()) {
    size += part.value.length;
    if (size > MAX_BYTES) return fail(413, "That photo is too big.");
    chunks.push(part.value);
  }
  const bytes = Buffer.concat(chunks);
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!isJpeg) return fail(415, "That isn't a photo.");

  try {
    return Response.json({ id: await savePhoto(bytes) }, { status: 201 });
  } catch (error) {
    console.error("Saving a photo failed", error);
    return fail(503, "Photos can't be saved right now.");
  }
}
