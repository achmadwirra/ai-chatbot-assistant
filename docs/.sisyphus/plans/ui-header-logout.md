# Rencana Eksekusi: Header Profile & Fix Logout

## Masalah
1. Tombol Logout di sidebar sering kali tertutup secara mendadak tanpa mengeksekusi proses keluar (terutama di mobile) karena bentrok dengan fungsi penutup sidebar.
2. Pengguna meminta agar Nama User ditampilkan di pojok kanan atas layar (Header).

## Langkah Eksekusi (Untuk Sisyphus)

### 1. Modifikasi Layout Utama (`client/src/app/chat/layout.tsx`)
- Tambahkan *state* untuk menyimpan data pengguna:
  `const [user, setUser] = useState<{name?: string, email: string} | null>(null);`
- Buat `useEffect` yang melakukan `axiosInstance.get("/user/me")` saat komponen dimuat, lalu panggil `setUser(response.data.user)`.
- Buat fungsi pembantu untuk mendapatkan inisial nama:
  ```typescript
  const getInitials = (name?: string, email?: string) => {
    if (name) return name.charAt(0).toUpperCase();
    if (email) return email.charAt(0).toUpperCase();
    return "U";
  };
  ```

### 2. Perbaiki Fungsi Logout
- Di dalam fungsi `handleLogout`, pastikan *default action* dicegah jika diperlukan dan pastikan proses `axiosInstance.post("/auth/logout")` di-`await` dengan benar sebelum memanggil `router.push("/login")`.

### 3. Tambahkan Profil di Pojok Kanan Atas (Header)
- Cari bagian yang me-render *Header* (bagian atas layar yang berisi tombol Hamburger menu).
- Tambahkan elemen UI di sebelah kanan *Header* tersebut yang menampilkan Nama/Inisial pengguna.
  Contoh struktur:
  ```tsx
  <div className="flex items-center gap-3">
    <span className="text-sm font-medium text-neutral-700 hidden sm:block">
      {user?.name || user?.email?.split('@')[0]}
    </span>
    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-sm">
      {getInitials(user?.name, user?.email)}
    </div>
  </div>
  ```