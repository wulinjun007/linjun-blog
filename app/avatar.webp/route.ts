import path from "node:path";
import sharp from "sharp";

export const dynamic = "force-static";

// The largest slot is 52 CSS pixels. Serve one shared 3x asset without EXIF.
export async function GET() {
  const avatar = await sharp(path.join(process.cwd(), "assets/avatar.jpg"))
    .rotate()
    .resize(156, 156)
    .webp({ quality: 84 })
    .toBuffer();

  return new Response(new Uint8Array(avatar), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=86400" },
  });
}
