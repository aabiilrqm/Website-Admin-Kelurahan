fotonya masih tidak terhapus, ini solusi yang telah saya dapatkan : 

2. Solusi Foto di Storage Tidak Ikut Terhapus
Menghapus baris data di tabel PostgreSQL (Database) tidak akan secara otomatis menghapus file fisik yang ada di Supabase Storage. Anda harus membuat alur (logika) penghapusan secara berurutan di dalam kode aplikasi Anda.

Alur yang benar saat tombol "Hapus" ditekan:

Ambil informasi path foto dari database (sebelum datanya dihapus).

Kirim perintah hapus file ke Supabase Storage.

Setelah file berhasil dihapus, kirim perintah hapus data ke tabel Database.

Contoh Implementasi Kode (Javascript):

JavaScript
async function hapusDataStruktur(idData, pathFoto) {
  try {
    // 1. Hapus foto dari Storage terlebih dahulu
    // Pastikan pathFoto HANYA berisi path file (contoh: 'folder/foto.jpg'), bukan URL lengkap
    if (pathFoto) {
      const { data: hapusStorage, error: errorStorage } = await supabase
        .storage
        .from('nama_bucket_anda')
        .remove([pathFoto]);

      if (errorStorage) {
        console.error("Gagal menghapus foto dari storage:", errorStorage);
        return; // Hentikan proses jika foto gagal dihapus
      }
    }

    // 2. Jika foto berhasil dihapus (atau tidak ada foto), hapus data dari Database
    const { data: hapusDB, error: errorDB } = await supabase
      .from('struktur_organisasi') // ganti dengan nama tabel Anda
      .delete()
      .eq('id', idData);

    if (errorDB) {
      console.error("Gagal menghapus data dari tabel:", errorDB);
    } else {
      console.log("Data dan foto berhasil dihapus sepenuhnya!");
    }

  } catch (error) {
    console.error("Terjadi kesalahan sistem:", error);
  }
}
Tips Penting Mengenai Path File:
Fungsi .remove([pathFoto]) pada Supabase hanya menerima path relatif file di dalam bucket, bukan URL lengkap.

Benar: 'profil/admin123.jpg'

Salah: '[https://xyz.supabase.co/storage/v1/object/public/bucket/profil/admin123.jpg](https://xyz.supabase.co/storage/v1/object/public/bucket/profil/admin123.jpg)'

Jika selama ini Anda menyimpan URL lengkap di dalam database, Anda harus memotong URL tersebut (menggunakan Javascript split atau regex) untuk mengambil bagian akhir (path file-nya) saja sebelum mengirimkannya ke fungsi .remove(). Oleh karena itu, best practice di Supabase adalah hanya menyimpan path file-nya saja di dalam tabel database.

coba terapkan ini 