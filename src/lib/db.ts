import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: string;
  created_at: string;
}

export interface AssetRow {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  category: string;
  tech_stack: string;
  price: number;
  file_name: string;
  file_content: string;
  downloads_count: number;
  author_id: number;
  author_name?: string;
  created_at: string;
  updated_at: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "devvault.db");

declare global {
  var __devvaultDb: DatabaseSync | undefined;
}

function hashSeedPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'creator',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      tech_stack TEXT NOT NULL,
      price INTEGER NOT NULL DEFAULT 0,
      file_name TEXT NOT NULL,
      file_content TEXT NOT NULL,
      downloads_count INTEGER NOT NULL DEFAULT 0,
      author_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
  if (userCount.count === 0) {
    const insertUser = db.prepare(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)"
    );
    const result = insertUser.run(
      "Hanif Creator",
      "demo@devvault.id",
      hashSeedPassword("demo1234"),
      "creator"
    );
    const authorId = Number(result.lastInsertRowid);

    const seedAssets = [
      {
        title: "Next.js 16 SaaS Starter Kit",
        slug: "nextjs-16-saas-starter-kit",
        summary: "Template full-stack SaaS lengkap dengan autentikasi cookie, dashboard analitik, dan REST API.",
        description:
          "Starter kit siap produksi menggunakan Next.js App Router, TypeScript, Tailwind CSS, dan SQLite. Cocok untuk membangun produk SaaS, portal member, atau MVP dalam hitungan jam.",
        category: "Starter Kit",
        tech_stack: "Next.js, TypeScript, Tailwind CSS, SQLite",
        price: 0,
        file_name: "nextjs-saas-starter-readme.md",
        file_content:
          "# Next.js 16 SaaS Starter Kit\n\n## Fitur\n- App Router + Server Components\n- Signed HTTP-Only Cookie Auth\n- Dashboard CRUD & Analytics\n\n## Cara Menjalankan\n1. npm install\n2. npm run dev\n",
        downloads_count: 142,
      },
      {
        title: "Modern Admin & Analytics UI",
        slug: "modern-admin-analytics-ui",
        summary: "Komponen dashboard responsif dengan tabel interaktif, kartu KPI, dan mode gelap.",
        description:
          "Kumpulan komponen UI dashboard modern berbasis Tailwind CSS v4. Dirancang untuk aplikasi manajemen inventaris, laporan keuangan, dan panel admin.",
        category: "UI Kit",
        tech_stack: "React 19, Tailwind CSS, Lucide Icons",
        price: 0,
        file_name: "admin-analytics-tokens.json",
        file_content: JSON.stringify(
          {
            name: "Modern Admin & Analytics UI",
            version: "1.2.0",
            tokens: { primary: "#4f46e5", surface: "#0f172a", radius: "0.75rem" },
          },
          null,
          2
        ),
        downloads_count: 98,
      },
      {
        title: "E-Commerce Checkout & Cart Flow",
        slug: "ecommerce-checkout-cart-flow",
        summary: "Alur keranjang belanja, ringkasan pesanan, dan validasi checkout full-stack.",
        description:
          "Implementasi lengkap fitur e-commerce mulai dari katalog produk, manajemen keranjang, perhitungan ongkos kirim, hingga pembuatan invoice otomatis.",
        category: "Full-Stack App",
        tech_stack: "Next.js, Route Handlers, TypeScript, Zod",
        price: 49000,
        file_name: "ecommerce-checkout-spec.md",
        file_content:
          "# E-Commerce Checkout Spec\n\n- GET /api/products\n- POST /api/cart\n- POST /api/checkout\n",
        downloads_count: 76,
      },
      {
        title: "REST API Rate Limiter & Auth Guard",
        slug: "rest-api-rate-limiter-auth-guard",
        summary: "Middleware keamanan API untuk Next.js Route Handlers dengan proteksi brute-force.",
        description:
          "Paket utilitas backend untuk melindungi endpoint API Next.js dari spam request, dilengkapi validasi token HMAC dan logging terstruktur.",
        category: "Backend & API",
        tech_stack: "Next.js API, Node Crypto, TypeScript",
        price: 0,
        file_name: "rate-limiter-middleware.ts",
        file_content:
          "export function checkRateLimit(ip: string, limit = 60): boolean {\n  // Sliding window in-memory guard\n  return Boolean(ip) && limit > 0;\n}\n",
        downloads_count: 115,
      },
      {
        title: "Developer Portfolio & Blog MDX",
        slug: "developer-portfolio-blog-mdx",
        summary: "Website portofolio developer dengan blog teknis, SEO metadata, dan halaman proyek.",
        description:
          "Template portofolio minimalis dan cepat untuk memamerkan studi kasus proyek, sertifikat, serta artikel teknis dengan dukungan OpenGraph.",
        category: "Template",
        tech_stack: "Next.js, Tailwind CSS, SEO, TypeScript",
        price: 0,
        file_name: "portfolio-checklist.md",
        file_content:
          "# Portfolio Launch Checklist\n- [x] Custom Metadata & OG Image\n- [x] Responsive Project Grid\n- [x] Fast Lighthouse Score\n",
        downloads_count: 204,
      },
      {
        title: "Realtime Invoice & PDF Generator",
        slug: "realtime-invoice-pdf-generator",
        summary: "Generator invoice bisnis otomatis dengan pratinjau langsung dan ekspor siap cetak.",
        description:
          "Aplikasi manajemen tagihan untuk freelancer dan agensi. Mendukung perhitungan pajak otomatis, status pembayaran, dan riwayat klien.",
        category: "Full-Stack App",
        tech_stack: "Next.js, SQLite, Tailwind CSS",
        price: 75000,
        file_name: "invoice-schema.sql",
        file_content:
          "CREATE TABLE invoices (\n  id INTEGER PRIMARY KEY,\n  client_name TEXT NOT NULL,\n  total_amount INTEGER NOT NULL,\n  status TEXT DEFAULT 'pending'\n);\n",
        downloads_count: 63,
      },
    ];

    const insertAsset = db.prepare(`
      INSERT INTO assets (
        title, slug, summary, description, category, tech_stack, price,
        file_name, file_content, downloads_count, author_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of seedAssets) {
      insertAsset.run(
        item.title,
        item.slug,
        item.summary,
        item.description,
        item.category,
        item.tech_stack,
        item.price,
        item.file_name,
        item.file_content,
        item.downloads_count,
        authorId
      );
    }
  }
}

export function getDb(): DatabaseSync {
  if (!globalThis.__devvaultDb) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const db = new DatabaseSync(DB_PATH);
    initSchema(db);
    globalThis.__devvaultDb = db;
  }
  return globalThis.__devvaultDb;
}
