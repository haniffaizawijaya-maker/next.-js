import { NextResponse } from "next/server";
import { getDb, AssetRow } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const assetId = Number(id);
  if (!Number.isInteger(assetId)) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  const db = getDb();
  const asset = db
    .prepare("SELECT * FROM assets WHERE id = ?")
    .get(assetId) as unknown as AssetRow | undefined;

  if (!asset) {
    return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
  }

  db.prepare("UPDATE assets SET downloads_count = downloads_count + 1 WHERE id = ?").run(assetId);

  const safeFileName = asset.file_name.replace(/[^a-zA-Z0-9._-]/g, "_") || "asset-download.txt";
  return new NextResponse(asset.file_content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeFileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
