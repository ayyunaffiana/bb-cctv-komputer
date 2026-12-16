import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import {
  addProductCatalog,
  addProjectCatalog,
  addTestimonialCatalog,
  deleteProductCatalog,
  deleteProjectCatalog,
  deleteTestimonialCatalog,
  getCatalog,
  resetProductsCatalog,
  resetProjectsCatalog,
  resetTestimonialsCatalog,
  updateCctvCalcCatalog,
  updateProductCatalog,
  updateProjectCatalog,
  updateTestimonialCatalog,
  updateTierCatalog,
} from "@/lib/catalog";

const unauthorized = () => NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return NextResponse.json(await getCatalog());
}

export async function PUT(req) {
  if (!(await isAdmin())) return unauthorized();
  const body = await req.json().catch(() => ({}));

  try {
    let catalog;
    if (body.type === "product_add") {
      catalog = await addProductCatalog(body);
    } else if (body.type === "product") {
      catalog = await updateProductCatalog(
        body.id,
        body.reset ? null : { name: body.name, desc: body.desc, price: body.price, cat: body.cat, badge: body.badge }
      );
    } else if (body.type === "product_delete") {
      catalog = await deleteProductCatalog(body.id);
    } else if (body.type === "product_reset") {
      catalog = await resetProductsCatalog();
    } else if (body.type === "project_add") {
      catalog = await addProjectCatalog(body);
    } else if (body.type === "project") {
      catalog = await updateProjectCatalog(
        body.id,
        body.reset ? null : { title: body.title, place: body.place, tag: body.tag }
      );
    } else if (body.type === "project_delete") {
      catalog = await deleteProjectCatalog(body.id);
    } else if (body.type === "project_reset") {
      catalog = await resetProjectsCatalog();
    } else if (body.type === "tier") {
      catalog = await updateTierCatalog(
        body.category,
        body.tierIndex,
        body.reset ? null : body.parts
      );
    } else if (body.type === "testimonial_add") {
      catalog = await addTestimonialCatalog(body);
    } else if (body.type === "testimonial_update") {
      catalog = await updateTestimonialCatalog(body.id, body);
    } else if (body.type === "testimonial_delete") {
      catalog = await deleteTestimonialCatalog(body.id);
    } else if (body.type === "testimonial_reset") {
      catalog = await resetTestimonialsCatalog();
    } else if (body.type === "cctv_calc") {
      catalog = await updateCctvCalcCatalog(body.reset ? null : body.cctvCalc);
    } else {
      return NextResponse.json({ error: "Tipe pembaruan tidak dikenal" }, { status: 400 });
    }

    revalidatePath("/");
    return NextResponse.json(catalog);
  } catch (e) {
    return NextResponse.json({ error: e?.message || "Gagal menyimpan katalog" }, { status: 400 });
  }
}
