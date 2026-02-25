# Rencana Eksekusi: Settings & Profil Pengguna

## Tujuan Utama
Menambahkan antarmuka (UI) Pengaturan Pengguna yang bisa diakses melalui modal di sidebar. Modal ini akan menangani dua fitur utama: "Update Nama" dan "Ganti Password".

## Batasan Ruang Lingkup (Scope)
- **IN**: Menambahkan kolom `name` di database Prisma, membuat endpoint API baru (`GET /api/user/me` dan `PATCH /api/user/settings`), membuat komponen Modal kustom di React/Next.js (tanpa *library* eksternal), dan mengintegrasikan modal tersebut ke dalam layout Chat.
- **OUT**: Upload foto profil (avatar), pengaturan tema Dark Mode, pengaturan notifikasi.
- **Keputusan Khusus**: Sistem **tidak akan** melakukan *logout* otomatis setelah password berhasil diubah (sesuai permintaan pengguna: "Tidak, tetap Login").

## Langkah Eksekusi (Untuk Sisyphus)

### Fase 1: Pembaruan Skema Database (Prisma)
1. Buka file `server/prisma/schema.prisma`.
2. Tambahkan kolom `name String?` pada model `User`.
3. Jalankan `npx prisma db push` (dari dalam folder `server`) untuk memperbarui struktur database tanpa menghapus data yang ada.
4. Jalankan `npx prisma generate` untuk memperbarui klien Prisma.

### Fase 2: Pembuatan API Backend (Express)
1. Buat file rute baru: `server/src/routes/user.ts`.
2. Di dalam file tersebut, buat dua endpoint yang dilindungi oleh *middleware* `authenticate`:
   - `GET /api/user/me`: Mengembalikan data pengguna saat ini (`id`, `email`, dan `name`).
   - `PATCH /api/user/settings`: Menerima dua jenis *payload* (bisa `name` saja, atau `currentPassword` & `newPassword`).
3. **Logika Update Password**:
   - Jika *payload* mengandung password, sistem wajib memverifikasi `currentPassword` menggunakan `bcrypt.compare`.
   - Tolak permintaan jika `newPassword` sama dengan `currentPassword`.
   - Lakukan *hash* pada `newPassword` baru dan simpan ke database.
   - Karena pengguna meminta untuk tetap login, **jangan hapus cookie** atau sesi yang aktif. Kembalikan respons sukses seperti biasa.
4. Daftarkan rute baru ini di `server/src/index.ts` dengan *prefix* `/api/user` (misal: `app.use('/api/user', userRoutes)`).

### Fase 3: Pembuatan Komponen Frontend (Next.js)
1. Buat file komponen baru: `client/src/components/chat/SettingsModal.tsx`.
2. Komponen ini menerima *props*: `isOpen` (boolean) dan `onClose` (fungsi).
3. Gunakan Tailwind CSS untuk membuat desain *overlay* modal yang modern (latar belakang redup transparan, *card* putih di tengah dengan sudut membulat/rounded-2xl).
4. Ketika modal terbuka (`useEffect` mendengarkan `isOpen`), lakukan `fetch` ke `/api/user/me` untuk mengambil nama pengguna saat ini, lalu isikan nilainya ke dalam form "Ubah Nama".
5. Bagi isi modal menjadi dua form terpisah:
   - **Form 1 (Ubah Nama)**: Input nama, tombol submit "Simpan Nama".
   - **Form 2 (Ganti Password)**: Input `currentPassword`, `newPassword`, dan `confirmPassword`. Tambahkan validasi di sisi *client* untuk memastikan `newPassword` cocok dengan `confirmPassword` sebelum di-submit. Tombol submit "Perbarui Password".
6. Gunakan `useToast` (yang sudah ada di sistem) untuk menampilkan notifikasi hijau/merah (berhasil/gagal) pada setiap aksi form.

### Fase 4: Integrasi ke Layout Utama
1. Buka file `client/src/app/chat/layout.tsx`.
2. Tambahkan state baru: `const [isSettingsOpen, setIsSettingsOpen] = useState(false);`.
3. Cari tombol "Settings" statis yang sudah ada di sidebar, lalu tambahkan *event* `onClick={() => setIsSettingsOpen(true)}`.
4. *Render* komponen `<SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />` di bagian bawah struktur JSX layout tersebut.

## Final Verification Wave (QA Check)
- [ ] Database memiliki kolom `name` baru dan tidak error.
- [ ] Tombol Settings di Sidebar berhasil membuka modal di tengah layar.
- [ ] Menyimpan nama berhasil menampilkan *toast* sukses dan memperbarui database.
- [ ] Mengganti password dengan password lama yang salah akan menampilkan *toast* error.
- [ ] Mengganti password berhasil dilakukan dan sesi (login) **tidak** terputus.
- [ ] Modal sepenuhnya responsif (nyaman digunakan di layar HP maupun Desktop).