import Landing from "@/components/Landing";
import { getImages } from "@/lib/images";

export const dynamic = "force-dynamic";

export default async function Home() {
  return <Landing images={await getImages()} />;
}
