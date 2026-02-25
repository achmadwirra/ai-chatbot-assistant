# Rencana Hotfix: Perbaikan API & Form Password di SettingsModal

## Masalah
Frontend `SettingsModal.tsx` menggunakan endpoint API yang salah (`/auth/me` dan `/auth/profile`) dan tidak memiliki implementasi form ganti password (hanya ada UI placeholder). Ini menyebabkan error `404 Not Found` saat pengguna mencoba menyimpan pengaturan.

## Langkah Eksekusi (Untuk Sisyphus)

### 1. Perbaiki Alamat API (Endpoint)
Buka `client/src/components/chat/SettingsModal.tsx` dan ubah:
- Pada baris `axiosInstance.get("/auth/me")`, ubah menjadi `axiosInstance.get("/user/me")`.
- Pada saat men-*set* state, ubah dari `setProfile(response.data)` menjadi `setProfile(response.data.user)` dan `setName(response.data.user.name || "")` (karena backend mengembalikan objek di dalam properti `user`).
- Pada fungsi `handleUpdateProfile`, ubah `axiosInstance.patch("/auth/profile", { name })` menjadi `axiosInstance.patch("/user/settings", { name })`.

### 2. Implementasikan Form Ganti Password
- Tambahkan state baru di bagian atas komponen:
  ```typescript
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  ```
- Buat fungsi `handleUpdatePassword(e: React.FormEvent)` yang akan:
  - Melakukan `e.preventDefault()`.
  - Memvalidasi secara lokal: `if (newPassword !== confirmPassword) { return toast.error("Passwords do not match"); }`
  - Mengirim `PATCH` ke `/user/settings` dengan payload `{ currentPassword, newPassword }`.
  - Mengosongkan field setelah berhasil dan menampilkan *toast* sukses/error.
- Ganti bagian `{activeTab === "security" && (...) }` yang tadinya berisi *placeholder* dengan form input sungguhan untuk `currentPassword`, `newPassword`, dan `confirmPassword`, serta tombol *Submit*.