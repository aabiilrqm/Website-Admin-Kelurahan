'use client';

import { useState, useActionState, useEffect } from 'react';
import { Pencil, X, Loader2, Trash2, Plus } from 'lucide-react';
import { updateStruktur, deleteStruktur, createStruktur } from './actions';

type Pengurus = {
  id: number;
  nama: string;
  role: string;
  kategori: string;
  bio: string;
  nip: string;
  foto?: string | null;
};

type State = {
  error: string | null;
  success: boolean;
};

const initialState: State = { error: null, success: false };

async function actionWrapper(prevState: State, formData: FormData): Promise<State> {
  const isEdit = formData.has('id') && formData.get('id') !== '';
  const result = isEdit ? await updateStruktur(formData) : await createStruktur(formData);
  if (result?.error) {
    return { error: result.error, success: false };
  }
  return { error: null, success: true };
}

export default function ClientPage({ initialData }: { initialData: Pengurus[] }) {
  const [editingData, setEditingData] = useState<Pengurus | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [state, formAction, isPending] = useActionState(actionWrapper, initialState);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus data ini?')) {
      setIsDeleting(id);
      await deleteStruktur(id.toString());
      setIsDeleting(null);
    }
  };

  // Close modal when successfully updated
  useEffect(() => {
    if (state?.success) {
      setEditingData(null);
      setIsAdding(false);
      state.success = false; // Reset
    }
  }, [state?.success]);

  return (
    <>
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setIsAdding(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah Pengurus
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800">
                <th className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100 w-16">Foto</th>
                <th className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Nama</th>
                <th className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Jabatan</th>
                <th className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">NIP</th>
                <th className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {initialData.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/20 transition-colors">
                  <td className="px-6 py-4">
                    {item.foto ? (
                      <img src={item.foto} alt={item.nama} className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-700" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 font-medium border border-zinc-200 dark:border-zinc-700">
                        {item.nama.charAt(0)}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-zinc-900 dark:text-zinc-100">{item.nama}</div>
                    <div className="text-sm text-zinc-500">{item.kategori}</div>
                  </td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">{item.role}</td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">{item.nip || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingData(item)}
                        className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 dark:text-blue-400 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 rounded-lg transition-colors"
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
                    Tidak ada data struktur organisasi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Add Modal (Glassmorphism) */}
      {(editingData || isAdding) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                {isAdding ? 'Tambah Struktur' : 'Edit Struktur'}
              </h3>
              <button
                onClick={() => {
                  setEditingData(null);
                  setIsAdding(false);
                }}
                className="p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form action={formAction} className="p-6 space-y-4">
              {editingData && <input type="hidden" name="id" value={editingData.id} />}
              
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Foto {editingData && <span className="text-zinc-400 font-normal">(Biarkan kosong jika tidak ingin mengubah)</span>}
                </label>
                <div className="flex items-center gap-4">
                  {editingData?.foto && (
                    <img src={editingData.foto} alt="Current" className="w-12 h-12 rounded-full object-cover border border-zinc-200 dark:border-zinc-700" />
                  )}
                  <input
                    name="foto"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file && file.size > 1024 * 1024) {
                        alert('Ukuran foto maksimal 1MB. Silakan pilih foto dengan ukuran lebih kecil.');
                        e.target.value = '';
                      }
                    }}
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/30 dark:file:text-blue-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Nama</label>
                <input
                  name="nama"
                  type="text"
                  defaultValue={editingData?.nama || ''}
                  required
                  className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Jabatan</label>
                  <input
                    name="role"
                    type="text"
                    defaultValue={editingData?.role || ''}
                    required
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Kategori</label>
                  <input
                    name="kategori"
                    type="text"
                    defaultValue={editingData?.kategori || ''}
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">NIP</label>
                <input
                  name="nip"
                  type="text"
                  defaultValue={editingData?.nip || ''}
                  className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Bio</label>
                <textarea
                  name="bio"
                  defaultValue={editingData?.bio || ''}
                  rows={4}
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
                  onClick={() => {
                    setEditingData(null);
                    setIsAdding(false);
                  }}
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
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}


