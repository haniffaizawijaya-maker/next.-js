import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb, AssetRow } from "@/lib/db";
import Navbar from "@/components/Navbar";
import DashboardClient from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const db = getDb();
  const myAssets = db
    .prepare(
      `SELECT a.*, u.name as author_name
       FROM assets a
       JOIN users u ON a.author_id = u.id
       WHERE a.author_id = ?
       ORDER BY a.created_at DESC, a.id DESC`
    )
    .all(user.id) as unknown as AssetRow[];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <DashboardClient initialAssets={myAssets} userName={user.name} />
    </div>
  );
}
