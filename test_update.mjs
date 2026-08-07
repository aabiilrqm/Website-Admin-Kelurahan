import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function testUpdate() {
  console.log("Fetching berita id=1...");
  const { data, error } = await supabase.from('berita').select('*').eq('id', 1).single();
  console.log("Current:", data);

  if (data) {
    const newJudul = data.judul + " (Tested)";
    console.log("Attempting to update judul to:", newJudul);
    const { data: updateData, error: updateError } = await supabase
      .from('berita')
      .update({ judul: newJudul })
      .eq('id', 1)
      .select();
    
    console.log("Update Error:", updateError);
    console.log("Update Result:", updateData);

    if (!updateError) {
      // Revert
      await supabase.from('berita').update({ judul: data.judul }).eq('id', 1);
    }
  }
}

testUpdate();
