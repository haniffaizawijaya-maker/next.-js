import { NextResponse } from "next/server";
import { getDb, AssetRow } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

function toSlug(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
  return `${base || "asset"}-${Date.now().toString(36)}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const category = searchParams.get("category")?.trim() ?? "";
  const mine = searchParams.get("mine") === "1";

  const db = getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (query) {
    conditions.push("(a.title LIKE ? OR a.summary LIKE ? OR a.tech_stack LIKE ?)");
    const like = `%${query}%`;
    params.push(like, like, like);
  }

  if (category && category !== "Semua") {
    conditions.push("a.category = ?");
    params.push(category);
  }

  if (mine) {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    conditions.push("a.author_id = ?");
    params.push(user.id);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const sql = `
    SELECT a.*, u.name as author_name
    FROM assets a
    JOIN users u ON a.author_id = u.id
    ${whereClause}
    ORDER BY a.created_at DESC, a.id DESC
  `;

  const assets = db.prepare(sql).all(...params) as unknown as AssetRow[];
  return NextResponse.json({ assets });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      summary?: string;
      description?: string;
      category?: string;
      tech_stack?: string;
      price?: number;
      file_name?: string;
      file_content?: string;
    };

    const title = body.title?.trim();
    const summary = body.summary?.trim();
    const description = body.description?.trim() || summary;
    const category = body.category?.trim() || "Starter Kit";
    const techStack = body.tech_stack?.trim() || "Next.js, TypeScript, Tailwind CSS";
    const price = Number.isFinite(Number(body.price)) ? Math.max(0, Number(body.price)) : 0;
    const fileName = body.file_name?.trim() || "starter-readme.md";
    const fileContent =
      body.file_content?.trim() || `# ${title}\n\n${summary}\n\nTech Stack: ${techStack}\n`;

    if (!title || !summary) {
      return NextResponse.json(
        { error: "Judul dan ringkasan aset wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const slug = toSlug(title);

    const result = db
      .prepare(
        `INSERT INTO assets (
          title, slug, summary, description, category, tech_stack, price,
          file_name, file_content, author_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        title,
        slug,
        summary,
        description ?? summary,
        category,
        techStack,
        price,
        fileName,
        fileContent,
        user.id
      );

    const created = db
      .prepare(
        `SELECT a.*, u.name as author_name
         FROM assets a
         JOIN users u ON a.author_id = u.id
         WHERE a.id = ?`
      )
      .get(Number(result.lastInsertRowid)) as unknown as AssetRow;

    return NextResponse.json({ asset: created }, { status: 201 });
  } catch (error) {
    console.error("Create asset error:", error);
    return NextResponse.json({ error: "Gagal menambahkan aset." }, { status: 500 });
  }
}
