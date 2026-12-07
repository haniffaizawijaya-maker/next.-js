import Link from "next/link";
import { ArrowRight, Database, Lock, Rocket } from "lucide-react";
import { getDb, AssetRow } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import AssetCatalog from "@/components/AssetCatalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = getDb();
  const user = await getCurrentUser();

  const assets = db
    .prepare(
      `SELECT a.*, u.name as author_name
       FROM assets a
       JOIN users u ON a.author_id = u.id
       ORDER BY a.created_at DESC, a.id DESC`
    )
    .all() as unknown as AssetRow[];

  const totalDownloads = assets.reduce((sum, item) => sum + item.downloads_count, 0);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden py-16 sm:py-20">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.16),transparent_60%)]" />
          <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6">
            <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
              <Rocket className="h-3.5 w-3.5" />
              Next.js 16 Full-Stack Showcase Project
            </div>
            <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Platform Distribusi & Showcase{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-cyan-300 bg-clip-text text-transparent">
                Aset Digital Developer
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Dibangun secara full-stack dengan Next.js App Router, REST API Route Handlers,
              autentikasi HTTP-only cookie, dan database SQLite terintegrasi.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={user ? "/dashboard" : "/login"}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500"
              >
                {user ? "Buka Dashboard Creator" : "Masuk & Upload Aset"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#katalog"
                className="rounded-xl border border-slate-800 bg-slate-900/70 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-700 hover:bg-slate-800"
              >
                Jelajahi Katalog
              </a>
            </div>

            {/* Stats */}
            <div className="mx-auto mt-12 grid max-w-3xl grid-cols-3 gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4 sm:p-6">
              <div>
                <p className="text-2xl font-bold text-white sm:text-3xl">{assets.length}</p>
                <p className="mt-1 text-xs text-slate-400">Total Aset Digital</p>
              </div>
              <div className="border-x border-slate-800">
                <p className="text-2xl font-bold text-indigo-400 sm:text-3xl">
                  {totalDownloads}
                </p>
                <p className="mt-1 text-xs text-slate-400">Total Unduhan</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-400 sm:text-3xl">SQLite</p>
                <p className="mt-1 text-xs text-slate-400">Full-Stack DB</p>
              </div>
            </div>

            <div className="mx-auto mt-6 flex max-w-2xl flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-indigo-400" />
                REST API + SQLite Persistence
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                Signed Cookie Auth (HMAC + scrypt)
              </span>
            </div>
          </div>
        </section>

        <div id="katalog">
          <AssetCatalog initialAssets={assets} />
        </div>
      </main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        DevVault Full-Stack Showcase &bull; Dibuat dengan Next.js, TypeScript, Tailwind CSS &amp; SQLite
      </footer>
    </div>
  );
}
