# Rencana Eksekusi: Persiapan Repositori GitHub

## Tujuan Utama
Mengamankan file kredensial (seperti `.env`) dan mencegah folder besar (`node_modules`, `.next`) terunggah ke repositori Git. Membuat dokumentasi proyek (`README.md`) serta *template environment* (`.env.example`).

## Batasan Ruang Lingkup (Scope)
- **IN**: Pembuatan/Penulisan `.gitignore`, `.env.example`, dan `README.md` di level Root, Client, dan Server. Penghapusan cache Git (`git rm --cached`) untuk `.env` jika terlanjur ter-*track*.
- **OUT**: Melakukan *commit* atau *push* otomatis ke GitHub (ini akan dilakukan manual oleh Pengguna).

## Langkah Eksekusi (Untuk Sisyphus)

### Fase 1: File Gitignore Global
1. Buat/Tiban file `/mnt/d/project/ai-chatbot-assistant/.gitignore` di direktori *root*.
2. Isi file dengan pola standar Node.js, Next.js, dan Prisma:
```text
# Dependencies
node_modules/
.pnp
.pnp.js

# Environment variables
.env
.env*.local
.env.development.local
.env.test.local
.env.production.local
.env.local

# Next.js
client/.next/
client/out/
client/build/
.vercel

# Server & Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*
logs/
*.log
server/public/uploads/
!server/public/uploads/.gitkeep

# Prisma
server/prisma/dev.db
server/prisma/dev.db-journal

# Editor directories and files
.idea
.vscode/
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?
.DS_Store

# OhMyOpenCode plans/drafts
.sisyphus/
```

### Fase 2: Pengamanan Cache Git
1. Jalankan `git rm -r --cached .env server/.env client/.env` dari direktori *root* untuk berjaga-jaga jika file tersebut sudah telanjur masuk ke sistem *tracking* Git (jangan panik jika error karena file tidak ditemukan, artinya file memang aman).
2. Jalankan `git rm -r --cached node_modules server/node_modules client/node_modules client/.next` jika ada.

### Fase 3: Pembuatan .env.example
1. Buat `/mnt/d/project/ai-chatbot-assistant/server/.env.example`:
```env
# Server Configuration
PORT=5000
CLIENT_URL=http://localhost:3000

# Database Configuration
DATABASE_URL="file:./dev.db"

# JWT Auth Secrets
JWT_SECRET="your_super_secret_jwt_key_here"
JWT_REFRESH_SECRET="your_super_secret_refresh_key_here"
COOKIE_SECRET="your_super_secret_cookie_key_here"

# AI Providers
GROQ_API_KEY="gsk_your_groq_api_key_here"
```

2. Buat `/mnt/d/project/ai-chatbot-assistant/client/.env.example`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Fase 4: Penulisan README.md
1. Buat `/mnt/d/project/ai-chatbot-assistant/README.md`.
2. Tuliskan dokumentasi profesional dalam bahasa Inggris (atau Indonesia) yang mencakup:
   - Nama Proyek: AI Chatbot Assistant
   - Tech Stack: Next.js 15, React 19, Tailwind CSS, Express, Prisma, Groq LLaMA Vision.
   - Cara Setup:
     - Ingatkan pengguna untuk menyalin `.env.example` menjadi `.env`.
     - Instruksi spesifik: Jalankan `npm install`, `npx prisma db push`, dan `npm run dev` melalui terminal PowerShell (Windows).
     - Menjelaskan bahwa agen AI internal berjalan via WSL.

Selesaikan ke-4 fase ini dengan cermat.