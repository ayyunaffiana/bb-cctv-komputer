import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR } from "@/lib/images";

const MIME = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml" };

export async function GET(_req, { params }) {
  const { file } = await params;
  const name = path.basename(file);
  const type = MIME[name.split(".").pop()?.toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(buf, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", ...(type === "image/svg+xml" ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" } : {}) } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
