'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'

export async function updateStruktur(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  // Fetch existing data to get the old photo URL
  const { data: existingData } = await supabase
    .from('struktur_organisasi')
    .select('foto')
    .eq('id', id)
    .single();

  let fotoUrl: string | undefined = undefined;
  const fotoFile = formData.get('foto') as File | null;
  
  if (fotoFile && fotoFile.size > 0) {
    if (fotoFile.size > 1 * 1024 * 1024) {
      return { error: 'Ukuran foto maksimal 1MB' };
    }

    const fileExt = fotoFile.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    const { error: uploadError } = await supabase
      .storage
      .from('foto_struktur')
      .upload(fileName, fotoFile);

    if (uploadError) {
      return { error: 'Gagal mengunggah foto: ' + uploadError.message };
    }

    const { data: publicUrlData } = supabase
      .storage
      .from('foto_struktur')
      .getPublicUrl(fileName);

    fotoUrl = publicUrlData.publicUrl;

    // Delete old photo if exists
    if (existingData?.foto) {
      try {
        const urlWithoutQuery = existingData.foto.split('?')[0];
        const oldFileName = urlWithoutQuery.split('/').pop();
        if (oldFileName) {
          const decodedFileName = decodeURIComponent(oldFileName);
          const { error: removeError } = await supabase.storage.from('foto_struktur').remove([decodedFileName]);
          if (removeError) {
            console.error("Gagal menghapus foto lama:", removeError);
          }
        }
      } catch (err) {
        console.error("Error saat menghapus foto lama:", err);
      }
    }
  }

  const data: any = {
    nama: formData.get('nama') as string,
    role: formData.get('role') as string,
    kategori: formData.get('kategori') as string,
    bio: formData.get('bio') as string,
    nip: formData.get('nip') as string,
  }

  if (fotoUrl) {
    data.foto = fotoUrl;
  }

  const { error } = await supabase
    .from('struktur_organisasi')
    .update(data)
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/struktur-organisasi')
  return { success: true }
}

export async function deleteStruktur(id: string) {
  const supabase = await createClient()
  
  const { data: existingData } = await supabase
    .from('struktur_organisasi')
    .select('foto')
    .eq('id', id)
    .single();

  // 1. Hapus dari storage terlebih dahulu
  if (existingData?.foto) {
    try {
      const urlWithoutQuery = existingData.foto.split('?')[0];
      const oldFileName = urlWithoutQuery.split('/').pop();
      if (oldFileName) {
        const decodedFileName = decodeURIComponent(oldFileName);
        const { error: removeError } = await supabase.storage.from('foto_struktur').remove([decodedFileName]);
        
        if (removeError) {
          console.error("Gagal menghapus foto:", removeError);
          return { error: 'Gagal menghapus foto dari storage: ' + removeError.message };
        }
      }
    } catch (err) {
      console.error("Error saat menghapus foto:", err);
      return { error: 'Terjadi kesalahan sistem saat menghapus foto.' };
    }
  }

  // 2. Hapus data dari database
  const { error } = await supabase
    .from('struktur_organisasi')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/struktur-organisasi')
  return { success: true }
}

export async function createStruktur(formData: FormData) {
  const supabase = await createClient()

  let fotoUrl: string | undefined = undefined;
  const fotoFile = formData.get('foto') as File | null;
  
  if (fotoFile && fotoFile.size > 0) {
    if (fotoFile.size > 1 * 1024 * 1024) {
      return { error: 'Ukuran foto maksimal 1MB' };
    }

    const fileExt = fotoFile.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    const { error: uploadError } = await supabase
      .storage
      .from('foto_struktur')
      .upload(fileName, fotoFile);

    if (uploadError) {
      return { error: 'Gagal mengunggah foto: ' + uploadError.message };
    }

    const { data: publicUrlData } = supabase
      .storage
      .from('foto_struktur')
      .getPublicUrl(fileName);

    fotoUrl = publicUrlData.publicUrl;
  }

  const data: any = {
    nama: formData.get('nama') as string,
    role: formData.get('role') as string,
    kategori: formData.get('kategori') as string,
    bio: formData.get('bio') as string,
    nip: formData.get('nip') as string,
  }

  if (fotoUrl) {
    data.foto = fotoUrl;
  }

  const { error } = await supabase
    .from('struktur_organisasi')
    .insert(data)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/struktur-organisasi')
  return { success: true }
}
