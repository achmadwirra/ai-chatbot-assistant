# Rencana Hotfix: Syntax Error Semicolon / Catch Block

## Masalah
Terdapat sintaks `catch` yang berulang (double catch) pada fungsi `fetchProfile` di dalam `client/src/components/chat/SettingsModal.tsx` mulai dari baris 43 hingga 47. Sisyphus salah saat meniban (*overwrite*) kode lama, sehingga blok `try...catch` menjadi cacat dan Next.js gagal melakukan *build*.

## Langkah Eksekusi (Untuk Sisyphus)
1. Buka file `client/src/components/chat/SettingsModal.tsx`.
2. Perbaiki fungsi `fetchProfile` menjadi bentuk `try...catch...finally` yang benar. Hapus baris *fallback* lama yang mengarah ke `/auth/me` yang tertinggal.
   Kode yang benar seharusnya seperti ini:
   ```typescript
     const fetchProfile = async () => {
       setIsLoading(true);
       try {
         const response = await axiosInstance.get("/user/me");
         setProfile(response.data.user);
         setName(response.data.user.name || "");
       } catch (error) {
         console.error("Failed to fetch profile:", error);
         toast.error("Failed to load profile settings");
       } finally {
         setIsLoading(false);
       }
     };
   ```
3. Pastikan tidak ada `catch` ganda. Simpan file.