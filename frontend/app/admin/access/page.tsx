import { redirect } from "next/navigation";

export default function AdminAccessIndexPage() {
  redirect("/admin/access/users");
}
