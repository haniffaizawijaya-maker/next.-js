import { NextResponse } from "next/server";
import { getDb, AssetRow } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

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
    .prepare(
      `SELECT a.*, u.name as author_name
       FROM assets a
       JOIN users u ON a.author_id = u.id
       WHERE a.id = ?`
    )
    .get(assetId) as unknown as AssetRow | undefined;

  if (!asset) {
    return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ asset });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const assetId = Number(id);
  if (!Number.isInteger(assetId)) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM assets WHERE id = ?")
    .get(assetId) as unknown as AssetRow | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
  }
  if (existing.author_id !== user.id) {
    return NextResponse.json({ error: "Anda tidak memiliki akses ke aset ini." }, { status: 403 });
  }

  const body = (await request.json()) as Partial<{
    title: string;
    summary: string;
    description: string;
    category: string;
    tech_stack: string;
    price: number;
    file_name: string;
    file_content: string;
  }>;

  const title = body.title?.trim() ?? existing.title;
  const summary = body.summary?.trim() ?? existing.summary;
  const description = body.description?.trim() ?? existing.description;
  const category = body.category?.trim() ?? existing.category;
  const techStack = body.tech_stack?.trim() ?? existing.tech_stack;
  const price =
    body.price !== undefined && Number.isFinite(Number(body.price))
      ? Math.max(0, Number(body.price))
      : existing.price;
  const fileName = body.file_name?.trim() ?? existing.file_name;
  const fileContent = body.file_content?.trim() ?? existing.file_content;

  db.prepare(
    `UPDATE assets
     SET title = ?, summary = ?, description = ?, category = ?, tech_stack = ?,
         price = ?, file_name = ?, file_content = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(title, summary, description, category, techStack, price, fileName, fileContent, assetId);

  const updated = db
    .prepare(
      `SELECT a.*, u.name as author_name
       FROM assets a
       JOIN users u ON a.author_id = u.id
       WHERE a.id = ?`
    )
    .get(assetId) as unknown as AssetRow;

  return NextResponse.json({ asset: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const assetId = Number(id);
  if (!Number.isInteger(assetId)) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT author_id FROM assets WHERE id = ?")
    .get(assetId) as unknown as { author_id: number } | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
  }
  if (existing.author_id !== user.id) {
    return NextResponse.json({ error: "Anda tidak memiliki akses untuk menghapus aset ini." }, { status: 403 });
  }

  db.prepare("DELETE FROM assets WHERE id = ?").run(assetId);
  return NextResponse.json({ ok: true });
}
