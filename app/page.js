import Landing from "@/components/Landing";
import { getImages } from "@/lib/images";
import { getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [images, catalog] = await Promise.all([getImages(), getCatalog()]);
  return <Landing images={images} catalog={catalog} />;
}
