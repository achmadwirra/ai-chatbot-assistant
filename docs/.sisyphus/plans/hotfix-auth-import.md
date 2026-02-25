# Rencana Hotfix: Memperbaiki Error Import AuthRequest

## Masalah
Server `npm run dev` mogok dengan pesan: `SyntaxError: The requested module '../middlewares/auth.js' does not provide an export named 'AuthRequest'`.
Ini terjadi karena `AuthRequest` di `server/src/middlewares/auth.ts` di-ekspor sebagai *interface* TypeScript, sehingga harus diimpor sebagai `type` di dalam `server/src/routes/user.ts`.

## Langkah Eksekusi (Untuk Sisyphus)
1. Buka file `server/src/routes/user.ts`.
2. Ubah baris impor untuk `AuthRequest` menjadi:
   `import { authenticate, type AuthRequest } from '../middlewares/auth.js';`
3. Pastikan tidak ada *error syntax* lain di dalam rute tersebut.