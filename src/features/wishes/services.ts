const MAX_SIDE = 1400;

/** Shrinks a photo in the browser. Re-encoding also strips its GPS location and other metadata. */
async function shrink(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`${file.name} can't be read here. Try a JPG or PNG.`);
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't prepare photos.");
  ctx.fillStyle = "#fff"; // JPEG has no transparency.
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("This browser can't prepare photos."))),
      "image/jpeg",
      0.82,
    ),
  );
}

/** Uploads one photo and returns its id. */
export async function uploadPhoto(file: File): Promise<string> {
  const body = await shrink(file);
  const response = await fetch("/api/photos", {
    method: "POST",
    headers: { "Content-Type": "image/jpeg" },
    body,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "The upload failed. Try again.");
  return data.id;
}
