'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'

export async function updateStruktur(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const data = {
    nama: formData.get('nama') as string,
    role: formData.get('role') as string,
    kategori: formData.get('kategori') as string,
    bio: formData.get('bio') as string,
    nip: formData.get('nip') as string,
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
