import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  console.log("Checking 'struktur_organisasi'...");
  const { data: orgData, error: orgErr } = await supabase.from('struktur_organisasi').select('*').limit(1);
  if (orgErr) console.error("Error 'struktur_organisasi':", orgErr);
  else console.log("Data:", orgData);

  console.log("Checking 'berita'...");
  const { data: beritaData, error: beritaErr } = await supabase.from('berita').select('*').limit(1);
  if (beritaErr) console.error("Error 'berita':", beritaErr);
  else console.log("Data:", beritaData);
}

check();
