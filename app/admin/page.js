import { adminDisabled, isAdmin, usingDefaultPassword } from "@/lib/auth";
import { getImageEntries } from "@/lib/images";
import { getCatalog } from "@/lib/catalog";
import { IMAGE_SLOTS } from "@/lib/imageSlots";
import AdminDashboard from "./AdminDashboard";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — BB CCTV & Komputer", robots: { index: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <LoginForm defaultPw={usingDefaultPassword()} disabled={adminDisabled()} />;
  const [entries, catalog] = await Promise.all([getImageEntries(true), getCatalog(true)]);
  return (
    <AdminDashboard
      slots={IMAGE_SLOTS}
      initial={entries}
      initialCatalog={catalog}
      defaultPw={usingDefaultPassword()}
    />
  );
}
