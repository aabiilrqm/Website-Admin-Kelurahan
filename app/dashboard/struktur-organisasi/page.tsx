import { createClient } from '@/utils/supabase/server';
import ClientPage from './ClientPage';

export default async function StrukturOrganisasiPage() {
  const supabase = await createClient();
  const { data: struktur } = await supabase
    .from('struktur_organisasi')
    .select('*')
    .order('id', { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Struktur Organisasi
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-2">
          Kelola data pimpinan dan pengurus kelurahan.
        </p>
      </div>

      <ClientPage initialData={struktur || []} />
    </div>
  );
}
