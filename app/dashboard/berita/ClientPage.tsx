'use client';

import { useState, useActionState, useEffect } from 'react';
import { Pencil, Plus, X, Loader2, Trash2 } from 'lucide-react';
import { saveBerita, deleteBerita } from './actions';

type Berita = {
  id: number;
  judul: string;
  deskripsi: string;
  tanggal: string;
  kategori: string;
  foto: string;
};

type State = {
  error: string | null;
  success: boolean;
};

const initialState: State = { error: null, success: false };

async function actionWrapper(prevState: State, formData: FormData): Promise<State> {
  const result = await saveBerita(formData);
  if (result?.error) {
    return { error: result.error, success: false };
  }
  return { error: null, success: true };
}

export default function ClientPage({ initialData }: { initialData: Berita[] }) {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingData, setEditingData] = useState<Berita | null>(null);
  const [state, formAction, isPending] = useActionState(actionWrapper, initialState);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus berita ini?')) {
      setIsDeleting(id);
      await deleteBerita(id.toString());
      setIsDeleting(null);
    }
  };

  useEffect(() => {
    if (state?.success) {
      setModalMode(null);
      setEditingData(null);
      state.success = false;
    }
  }, [state?.success]);

  const openEdit = (item: Berita) => {
    setEditingData(item);
    setModalMode('edit');
  };

  const openCreate = () => {
    setEditingData(null);
    setModalMode('create');
  };

  const close = () => {
    setModalMode(null);
    setEditingData(null);
  };

  return (
    <>
      <div className="flex justify-end mb-4">
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 dark:text-black text-white rounded-xl font-medium transition-all"
        >
          <Plus className="w-5 h-5" />
          Tambah Berita Baru
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800">
                <th className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100 w-24">Foto</th>
                <th className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Judul Berita</th>
                <th className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Tanggal</th>
                <th className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Kategori</th>
                <th className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {initialData.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/20 transition-colors">
                  <td className="px-6 py-4">
                    {item.foto ? (
                      <img src={item.foto} alt={item.judul} className="w-16 h-12 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800" />
                    ) : (
                      <div className="w-16 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs text-zinc-400">No Img</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-zinc-900 dark:text-zinc-100 line-clamp-1">{item.judul}</div>
                    <div className="text-sm text-zinc-500 line-clamp-1 mt-1">{item.deskripsi}</div>
                  </td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300 whitespace-nowrap">{item.tanggal}</td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300 whitespace-nowrap">{item.kategori}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(item)}
                        className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 dark:text-purple-400 dark:bg-purple-500/10 dark:hover:bg-purple-500/20 rounded-lg transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={isDeleting === item.id}
                        className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-500/10 dark:hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {isDeleting === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {initialData.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                    Tidak ada data berita.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal (Glassmorphism) */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 animate-in zoom-in-95 duration-200">
            <div className="sticky top-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md flex items-center justify-between p-6 border-b border-zinc-200 dark:border-zinc-800 z-10">
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                {modalMode === 'create' ? 'Tambah Berita' : 'Edit Berita'}
              </h3>
              <button
                onClick={close}
                className="p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form action={formAction} className="p-6 space-y-4">
              {modalMode === 'edit' && editingData && (
                <input type="hidden" name="id" value={editingData.id} />
              )}
              
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Judul Berita</label>
                <input
                  name="judul"
                  type="text"
                  defaultValue={editingData?.judul}
                  required
                  className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Kategori</label>
                  <input
                    name="kategori"
                    type="text"
                    defaultValue={editingData?.kategori}
                    required
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Tanggal (Teks)</label>
                  <input
                    name="tanggal"
                    type="text"
                    defaultValue={editingData?.tanggal}
                    required
                    placeholder="Contoh: Agustus 2026"
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Foto Berita</label>
                {modalMode === 'edit' && editingData?.foto && (
                  <div className="mb-2">
                    <p className="text-xs text-zinc-500 mb-1">Foto saat ini:</p>
                    <img src={editingData.foto} alt="Current" className="h-20 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800" />
                    <input type="hidden" name="existing_foto" value={editingData.foto} />
                  </div>
                )}
                <input
                  name="foto"
                  type="file"
                  accept="image/*"
                  required={modalMode === 'create'}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && file.size > 2 * 1024 * 1024) {
                      e.target.setCustomValidity("Ukuran maksimal foto adalah 2MB. Silakan pilih foto dengan ukuran lebih kecil.");
                      e.target.reportValidity();
                    } else {
                      e.target.setCustomValidity("");
                    }
                  }}
                  className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
                <p className="text-xs text-zinc-500 mt-1.5">*Maksimal ukuran file: 2MB</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Deskripsi</label>
                <textarea
                  name="deskripsi"
                  defaultValue={editingData?.deskripsi}
                  required
                  rows={6}
                  className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
                />
              </div>

              {state?.error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm">
                  {state.error}
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={close}
                  className="px-5 py-2.5 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl font-medium transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                >
                  {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  {modalMode === 'create' ? 'Simpan Berita' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
