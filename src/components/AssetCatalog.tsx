"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Download,
  Code2,
  User,
  X,
  FileCode2,
  Sparkles,
} from "lucide-react";
import type { AssetRow } from "@/lib/db";

const CATEGORIES = [
  "Semua",
  "Starter Kit",
  "UI Kit",
  "Full-Stack App",
  "Backend & API",
  "Template",
];

function formatPrice(price: number): string {
  if (price <= 0) {
    return "Gratis";
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function AssetCatalog({ initialAssets }: { initialAssets: AssetRow[] }) {
  const [assets, setAssets] = useState<AssetRow[]>(initialAssets);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [activeAsset, setActiveAsset] = useState<AssetRow | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((item) => {
      const matchesCat =
        selectedCategory === "Semua" || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.tech_stack.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [assets, query, selectedCategory]);

  function handleDownload(asset: AssetRow) {
    setAssets((prev) =>
      prev.map((a) =>
        a.id === asset.id ? { ...a, downloads_count: a.downloads_count + 1 } : a
      )
    );
    if (activeAsset?.id === asset.id) {
      setActiveAsset((prev) =>
        prev ? { ...prev, downloads_count: prev.downloads_count + 1 } : null
      );
    }
    window.location.href = `/api/assets/${asset.id}/download`;
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
      {/* Search & Filter Bar */}
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari template, starter kit, atau tech stack (mis. Next.js, SQLite)..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2.5 pr-4 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "border border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 py-16 text-center">
          <p className="text-sm text-slate-400">
            Tidak ada aset yang cocok dengan pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => (
            <article
              key={asset.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 transition hover:border-indigo-500/40 hover:bg-slate-900"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-300 ring-1 ring-indigo-500/20">
                    {asset.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      asset.price === 0
                        ? "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/20"
                        : "bg-amber-500/10 text-amber-300 ring-1 ring-amber-500/20"
                    }`}
                  >
                    {formatPrice(asset.price)}
                  </span>
                </div>

                <h3
                  onClick={() => setActiveAsset(asset)}
                  className="cursor-pointer text-lg font-semibold text-white transition group-hover:text-indigo-300"
                >
                  {asset.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">
                  {asset.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {asset.tech_stack.split(",").map((tech) => (
                    <span
                      key={tech.trim()}
                      className="rounded-md bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-300 ring-1 ring-slate-800"
                    >
                      {tech.trim()}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5" />
                    {asset.author_name || "Creator"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Download className="h-3.5 w-3.5" />
                    {asset.downloads_count}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveAsset(asset)}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
                  >
                    Detail
                  </button>
                  <button
                    onClick={() => handleDownload(asset)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Unduh
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {activeAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <button
              onClick={() => setActiveAsset(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Tutup modal"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-300 ring-1 ring-indigo-500/20">
                <Sparkles className="h-3 w-3" />
                {activeAsset.category}
              </span>
              <span className="text-xs text-slate-400">
                oleh {activeAsset.author_name || "Creator"}
              </span>
            </div>

            <h2 className="text-xl font-bold text-white">{activeAsset.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {activeAsset.description}
            </p>

            <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
                <FileCode2 className="h-4 w-4 text-indigo-400" />
                <span>File Paket: {activeAsset.file_name}</span>
              </div>
              <pre className="max-h-40 overflow-auto font-mono text-xs text-slate-300">
                {activeAsset.file_content}
              </pre>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Code2 className="h-4 w-4 text-indigo-400" />
                <span>{activeAsset.downloads_count} kali diunduh</span>
              </div>
              <button
                onClick={() => handleDownload(activeAsset)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                <Download className="h-4 w-4" />
                Unduh Paket ({formatPrice(activeAsset.price)})
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
