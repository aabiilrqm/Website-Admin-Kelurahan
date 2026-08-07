import { createClient } from '@/utils/supabase/server';
import { Users, Newspaper } from 'lucide-react';
import Link from 'next/link';

export default async function DashboardPage() {
  const supabase = await createClient();

  const [{ count: orgCount }, { count: beritaCount }] = await Promise.all([
    supabase.from('struktur_organisasi').select('*', { count: 'exact', head: true }),
    supabase.from('berita').select('*', { count: 'exact', head: true })
  ]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Dashboard
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-2">
          Selamat datang di panel admin Kelurahan Lautang Benteng.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/dashboard/struktur-organisasi" className="block group">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all shadow-sm hover:shadow-md">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 group-hover:scale-110 transition-transform">
                <Users className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total Pengurus</p>
                <p className="text-3xl font-bold text-zinc-900 dark:text-white mt-1">{orgCount || 0}</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/dashboard/berita" className="block group">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-purple-500/50 dark:hover:border-purple-500/50 transition-all shadow-sm hover:shadow-md">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400 group-hover:scale-110 transition-transform">
                <Newspaper className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total Berita</p>
                <p className="text-3xl font-bold text-zinc-900 dark:text-white mt-1">{beritaCount || 0}</p>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
