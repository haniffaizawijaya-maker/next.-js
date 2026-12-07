"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Download, X, Package } from "lucide-react";
import type { AssetRow } from "@/lib/db";

const CATEGORIES = [
  "Starter Kit",
  "UI Kit",
  "Full-Stack App",
  "Backend & API",
  "Template",
];

interface AssetFormState {
  title: string;
  summary: string;
  description: string;
  category: string;
  tech_stack: string;
  price: string;
  file_name: string;
  file_content: string;
}

const EMPTY_FORM: AssetFormState = {
  title: "",
  summary: "",
  description: "",
  category: "Starter Kit",
  tech_stack: "Next.js, TypeScript, Tailwind CSS",
  price: "0",
  file_name: "README.md",
  file_content: "# Project Starter\n\nInstruksi instalasi dan penggunaan.\n",
};

export default function DashboardClient({
  initialAssets,
  userName,
}: {
  initialAssets: AssetRow[];
  userName: string;
}) {
  const [assets, setAssets] = useState<AssetRow[]>(initialAssets);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AssetFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const totalDownloads = assets.reduce((sum, a) => sum + a.downloads_count, 0);

  function openCreateModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setModalOpen(true);
  }

  function openEditModal(asset: AssetRow) {
    setEditingId(asset.id);
    setForm({
      title: asset.title,
      summary: asset.summary,
      description: asset.description,
      category: asset.category,
      tech_stack: asset.tech_stack,
      price: String(asset.price),
      file_name: asset.file_name,
      file_content: asset.file_content,
    });
    setError("");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        price: Number(form.price) || 0,
      };

      const url = editingId ? `/api/assets/${editingId}` : "/api/assets";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { asset?: AssetRow; error?: string };
      if (!res.ok || !data.asset) {
        setError(data.error || "Gagal menyimpan aset.");
        return;
      }

      if (editingId) {
        setAssets((prev) =>
          prev.map((item) => (item.id === editingId ? data.asset! : item))
        );
      } else {
        setAssets((prev) => [data.asset!, ...prev]);
      }

      setModalOpen(false);
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Yakin ingin menghapus aset ini?");
    if (!confirmed) {
      return;
    }

    const res = await fetch(`/api/assets/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAssets((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Dashboard Creator
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Selamat datang, <span className="text-slate-200">{userName}</span>. Kelola aset
            digital yang tampil di katalog DevVault.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" />
          Tambah Aset Baru
        </button>
      </div>

      {/* Metrics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-xs font-medium text-slate-400">Total Aset Saya</p>
          <p className="mt-2 text-3xl font-bold text-white">{assets.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-xs font-medium text-slate-400">Total Unduhan</p>
          <p className="mt-2 text-3xl font-bold text-indigo-400">{totalDownloads}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-xs font-medium text-slate-400">Status Penyimpanan</p>
          <p className="mt-2 text-lg font-semibold text-emerald-400">
            SQLite Connected
          </p>
        </div>
      </div>

      {/* Asset List */}
      {assets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 py-16 text-center">
          <Package className="mx-auto mb-3 h-10 w-10 text-slate-600" />
          <p className="text-sm text-slate-400">
            Belum ada aset yang Anda unggah. Klik &quot;Tambah Aset Baru&quot; untuk memulai.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Judul Aset</th>
                  <th className="px-5 py-3.5">Kategori</th>
                  <th className="px-5 py-3.5">Harga</th>
                  <th className="px-5 py-3.5">Unduhan</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {assets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-slate-900/80">
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{asset.title}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                        {asset.tech_stack}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-300">{asset.category}</td>
                    <td className="px-5 py-4 text-xs font-medium text-emerald-400">
                      {asset.price === 0
                        ? "Gratis"
                        : `Rp ${asset.price.toLocaleString("id-ID")}`}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-xs text-slate-300">
                        <Download className="h-3.5 w-3.5 text-indigo-400" />
                        {asset.downloads_count}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(asset)}
                          className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                          title="Edit aset"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(asset.id)}
                          className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                          title="Hapus aset"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-bold text-white">
              {editingId ? "Edit Aset Digital" : "Tambah Aset Digital Baru"}
            </h2>

            {error && (
              <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Judul Aset *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Harga (IDR, 0 = Gratis)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Tech Stack (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={form.tech_stack}
                  onChange={(e) => setForm({ ...form, tech_stack: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Ringkasan Singkat *
                </label>
                <input
                  type="text"
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Deskripsi Lengkap
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Nama File Unduhan
                  </label>
                  <input
                    type="text"
                    value={form.file_name}
                    onChange={(e) => setForm({ ...form, file_name: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 font-mono text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Konten File Unduhan
                </label>
                <textarea
                  rows={4}
                  value={form.file_content}
                  onChange={(e) => setForm({ ...form, file_content: e.target.value })}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 font-mono text-xs text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Publikasikan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
