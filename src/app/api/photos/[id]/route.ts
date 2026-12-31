import { PHOTO_ID } from "@/features/wishes/wish";
import { loadPhoto } from "@/lib/photo-store";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const photo = PHOTO_ID.test(id) ? await loadPhoto(id) : null;
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
