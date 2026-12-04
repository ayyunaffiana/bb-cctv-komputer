import { adminDisabled, isAdmin, usingDefaultPassword } from "@/lib/auth";
import { getImages } from "@/lib/images";
import { IMAGE_SLOTS } from "@/lib/imageSlots";
import AdminDashboard from "./AdminDashboard";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — BB CCTV & Komputer", robots: { index: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <LoginForm defaultPw={usingDefaultPassword()} disabled={adminDisabled()} />;
  return <AdminDashboard slots={IMAGE_SLOTS} initial={await getImages()} defaultPw={usingDefaultPassword()} />;
}
