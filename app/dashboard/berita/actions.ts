'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'

export async function saveBerita(formData: FormData) {
  const supabase = await createClient()

  const deleteStorageFile = async (fotoUrl: string) => {
    if (!fotoUrl) return;
    try {
      const urlWithoutQuery = fotoUrl.split('?')[0];
      const fileName = urlWithoutQuery.split('/').pop();
      if (fileName) {
        const decodedFileName = decodeURIComponent(fileName);
        console.log("Mencoba menghapus file:", decodedFileName);
        const { data, error } = await supabase.storage.from('foto_kegiatan').remove([decodedFileName]);
        console.log("Hasil hapus storage:", data, error);
      }
    } catch (e) {
      console.error('Gagal menghapus gambar lama', e);
    }
  };

  const id = formData.get('id') as string | null

  let fotoUrl = formData.get('existing_foto') as string || '';
  const file = formData.get('foto') as File | null;

  if (file && file.size > 0) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('foto_kegiatan')
      .upload(fileName, file);
      
    if (uploadError) return { error: `Gagal upload gambar: ${uploadError.message}` };
    
    const { data: publicUrlData } = supabase.storage
      .from('foto_kegiatan')
      .getPublicUrl(fileName);
      
    fotoUrl = publicUrlData.publicUrl;

    // Hapus foto lama jika ada
    const oldFotoUrl = formData.get('existing_foto') as string;
    if (oldFotoUrl) {
      await deleteStorageFile(oldFotoUrl);
    }
  }

  const data = {
    judul: formData.get('judul') as string,
    deskripsi: formData.get('deskripsi') as string,
    tanggal: formData.get('tanggal') as string,
    kategori: formData.get('kategori') as string,
    foto: fotoUrl,
  }

  if (id) {
    // Edit existing
    const { error } = await supabase
      .from('berita')
      .update(data)
      .eq('id', id)

    if (error) return { error: error.message }
  } else {
    // Create new
    const { error } = await supabase
      .from('berita')
      .insert([data])

    if (error) return { error: error.message }
  }

  revalidatePath('/dashboard/berita')
  return { success: true }
}

export async function deleteBerita(id: string) {
  const supabase = await createClient()
  
  // Ambil data url foto sebelum dihapus
  const { data: item } = await supabase.from('berita').select('foto').eq('id', id).single();
  
  const { error } = await supabase
    .from('berita')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  // Hapus dari storage jika ada foto
  if (item?.foto) {
    try {
      const urlWithoutQuery = item.foto.split('?')[0];
      const fileName = urlWithoutQuery.split('/').pop();
      if (fileName) {
        const decodedFileName = decodeURIComponent(fileName);
        console.log("Mencoba menghapus file (dari deleteBerita):", decodedFileName);
        const { data, error: removeErr } = await supabase.storage.from('foto_kegiatan').remove([decodedFileName]);
        console.log("Hasil hapus storage (dari deleteBerita):", data, removeErr);
      }
    } catch (e) {
      console.error('Gagal menghapus gambar dari storage', e);
    }
  }

  revalidatePath('/dashboard/berita')
  return { success: true }
}
