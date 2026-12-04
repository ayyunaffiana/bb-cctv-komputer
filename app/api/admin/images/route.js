import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { getImages, setImage } from "@/lib/images";

const unauthorized = () => NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return NextResponse.json(await getImages());
}

// Body: { key, url }  -> url string untuk mengganti, url null untuk reset ke default
export async function PUT(req) {
  if (!(await isAdmin())) return unauthorized();
  const { key, url } = await req.json().catch(() => ({}));
  if (url !== null && (typeof url !== "string" || !/^(https?:\/\/|\/uploads\/)/.test(url.trim()) && url !== ""))
    return NextResponse.json({ error: "URL harus diawali http:// atau https://" }, { status: 400 });
  try {
    const images = await setImage(key, url === null ? null : url.trim());
    revalidatePath("/");
    return NextResponse.json(images);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
