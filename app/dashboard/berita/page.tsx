import { createClient } from '@/utils/supabase/server';
import ClientPage from './ClientPage';

export default async function BeritaPage() {
  const supabase = await createClient();
  const { data: berita } = await supabase
    .from('berita')
    .select('*')
    .order('id', { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Berita & Kegiatan
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-2">
          Kelola berita dan kegiatan terbaru kelurahan.
        </p>
      </div>

      <ClientPage initialData={berita || []} />
    </div>
  );
}
