import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { getImageEntries, setImage } from "@/lib/images";
import { validateTitleAndDescription } from "@/lib/imageValidation";

const unauthorized = () => NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return NextResponse.json(await getImageEntries());
}

// Body: { key, url?, title?, description? } -> url null untuk reset ke default, url undefined untuk update info saja
export async function PUT(req) {
  if (!(await isAdmin())) return unauthorized();
  const body = await req.json().catch(() => ({}));
  const { key, url, title, description } = body;

  if (
    url !== undefined &&
    url !== null &&
    (typeof url !== "string" || (!/^(https?:\/\/|\/uploads\/|\/catalog\/)/.test(url.trim()) && url !== ""))
  ) {
    return NextResponse.json({ error: "URL harus diawali http:// atau https://" }, { status: 400 });
  }

  const metaCheck = validateTitleAndDescription(
    title !== undefined ? title : "",
    description !== undefined ? description : ""
  );
  if (metaCheck.error) {
    return NextResponse.json({ error: metaCheck.error }, { status: 400 });
  }

  const meta = {};
  if (title !== undefined) meta.title = metaCheck.title;
  if (description !== undefined) meta.description = metaCheck.description;

  try {
    const nextUrl = url === undefined ? undefined : url === null ? null : url.trim();
    const entries = await setImage(key, nextUrl, meta);
    revalidatePath("/");
    return NextResponse.json(entries);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
