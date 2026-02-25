# Rencana Hotfix: Nama Profil Tidak Tampil di Header

## Masalah
Profil (nama dan inisial) di sudut kanan atas layar terlihat kosong (hanya lingkaran hitam).
Hal ini terjadi karena fungsi `fetchUser` di `client/src/app/(chat)/layout.tsx` salah memetakan respons dari API.
API backend `/api/user/me` mengembalikan struktur `{ user: { id, email, name } }`.
Namun di *frontend*, *state* `user` diisi langsung dengan `response.data` (yang merupakan keseluruhan objek), sehingga ketika komponen memanggil `user.name` atau `user.email`, nilainya selalu `undefined`.

## Langkah Eksekusi (Untuk Sisyphus)
1. Buka file `client/src/app/chat/layout.tsx`.
2. Cari fungsi `fetchUser` (sekitar baris 86-93).
3. Ubah baris `setUser(response.data);` menjadi `setUser(response.data.user);`.
4. Simpan file.