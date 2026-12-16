import Landing from "@/components/Landing";
import { getImageEntries } from "@/lib/images";
import { getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [imageEntries, catalog] = await Promise.all([getImageEntries(), getCatalog()]);
  const images = Object.fromEntries(Object.entries(imageEntries).map(([k, v]) => [k, v.url]));
  return <Landing images={images} imageEntries={imageEntries} catalog={catalog} />;
}
