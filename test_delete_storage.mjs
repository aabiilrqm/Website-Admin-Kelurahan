import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function testDelete() {
  const url = 'https://nkhekbwqrfjqhukewjjx.supabase.co/storage/v1/object/sign/foto_kegiatan/WhatsApp%20Image%202026-08-02%20at%2018.38.26.jpeg?token=...';
  const urlWithoutQuery = url.split('?')[0];
  const fileName = urlWithoutQuery.split('/').pop();
  console.log("Extracted filename:", fileName);
  const decodedFileName = decodeURIComponent(fileName);
  console.log("Decoded filename:", decodedFileName);

  const { data, error } = await supabase.storage.from('foto_kegiatan').remove([decodedFileName]);
  console.log("Data:", data);
  console.log("Error:", error);
}

testDelete();
