# Rencana Hotfix: Cannot read properties of undefined (reading 'split')

## Masalah
Layar berubah menjadi hitam dengan pesan "Something went wrong!" karena error `Cannot read properties of undefined (reading 'split')`.
Penyebabnya adalah agen Sisyphus sebelumnya menulis kode `{user.name.split(' ')...}` di file `client/src/app/chat/layout.tsx`.
Untuk pengguna lama yang baru saja ditambahkan kolom `name`-nya ke database, nilai `user.name` mereka adalah `null` atau `undefined`. Memanggil `.split()` pada nilai `null` akan membuat aplikasi React *crash* seketika.

## Langkah Eksekusi (Untuk Sisyphus)
1. Buka file `client/src/app/chat/layout.tsx`.
2. Cari baris yang mengandung `user.name.split(' ')` (sekitar baris 330 dan 349).
3. Ganti logika *rendering* inisial tersebut dengan pengecekan aman (opsional/fallback), misalnya menggunakan *ternary operator*:
   Ganti:
   `{user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}`
   Menjadi:
   `{user.name ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : user.email.charAt(0).toUpperCase()}`
4. Cari bagian yang menampilkan nama lengkap (sekitar baris 345):
   Ganti:
   `<span className="text-sm font-semibold text-neutral-800 leading-tight">{user.name}</span>`
   Menjadi:
   `<span className="text-sm font-semibold text-neutral-800 leading-tight">{user.name || user.email.split('@')[0]}</span>`
5. Simpan file dan pastikan tidak ada sintaks TypeScript yang *error*.