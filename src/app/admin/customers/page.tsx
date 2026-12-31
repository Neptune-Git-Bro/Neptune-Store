import { redirect } from "next/navigation";
import { getCurrentAccount, isAdminAccount } from "@/lib/auth";
import { AdminResourceTable } from "@/components/admin-resource-table";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const account = await getCurrentAccount();
  if (!account || !isAdminAccount(account)) redirect("/");
  return <AdminResourceTable resource="customers" />;
}
