# HR System | Chandari Heaven

Sistem informasi HR berbasis web untuk usaha F&B: data karyawan, absensi dengan lokasi dan selfie, cuti & izin, rekrutmen, serta chatbot yang menjawab pertanyaan dari dokumen perusahaan (RAG).

> Status: proyek pengembangan dengan data dummy. Belum siap dipakai dengan data karyawan asli (lihat [Keterbatasan](#keterbatasan)).

## Fitur

### HR
- **Dashboard**: jumlah karyawan, estimasi gaji bulanan, distribusi per bagian, antrean persetujuan.
- **Data Karyawan**: tambah, ubah, hapus, dan cari karyawan.
- **Akun & Akses**: atur username dan reset password karyawan.
- **Absensi & Shift**: daftar kehadiran beserta titik lokasi (tautan peta) dan foto selfie.
- **Cuti & Izin**: setujui atau tolak pengajuan, lengkap dengan alasannya.
- **Rekrutmen**: setujui permintaan kabag, kelola pipeline kandidat, onboarding sekaligus pembuatan akun.
- **Rekap Bulanan**: ringkasan per karyawan.
- **Knowledge Chatbot**: unggah dan hapus dokumen, serta atur hak aksesnya.

### Kepala Bagian
- Anggota bagian, absensi hari ini, dan cuti & izin bagiannya.
- Pengajuan tambahan karyawan beserta alasan kebutuhan.

### Karyawan
- **Profil Saya**: lihat data pekerjaan dan gaji, ubah data pribadi.
- **Kehadiran**: absen dengan titik lokasi dan selfie (keduanya wajib, sekali sehari).
- **Cuti & Izin**: ajukan dan pantau status.
- Ganti password mandiri satu kali.

### Chatbot (semua role)
- Menjawab dari dokumen yang diunggah HR, dengan nama dokumen sumber.
- Hak akses dokumen: semua, kabag & manajemen, atau HR saja.
- Membalas sapaan serta menjawab tanggal dan jam (WIB).

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, lucide-react, react-markdown |
| Backend | Node.js, Express 5, Mongoose |
| Database | MongoDB |
| AI | Gemini API (jawaban, embedding, reranking), LangChain text splitter |
| Dokumen | unpdf (PDF), mammoth (DOCX), TXT, MD |

## Alur Chatbot

```mermaid
flowchart LR
  A[HR unggah dokumen] --> B[Ambil teks] --> C[Potong teks] --> D[Embedding] --> E[(MongoDB)]
  F[Pertanyaan user] --> G[Saring hak akses] --> H[20 potongan termirip] --> I[Reranking] --> J[Jawaban Gemini]
  E --> G
```

## Struktur Folder

```
hr-system/
├── server/
│   ├── config/        koneksi database
│   ├── models/        User, Employee, Attendance, LeaveRequest, JobRequest, Knowledge
│   ├── routes/        auth, employees, attendance, leaves, recruitment, reports, chatbot, me
│   ├── utils/         token login, RAG
│   └── server.js
└── src/
    ├── components/    login, chatbot, pop-up, form pengajuan
    ├── hrd/           halaman HR
    ├── kepaladivisi/  halaman kepala bagian
    ├── karyawan/      halaman karyawan
    └── services/      pemanggilan API
```

## Cara Menjalankan

### Kebutuhan
- Node.js versi LTS terbaru
- MongoDB (lokal atau Atlas)
- API key dari Google AI Studio

### 1. Clone dan install

```bash
git clone https://github.com/Petraa3/hr-system.git
cd hr-system
npm install
cd server
npm install
```

### 2. Buat `server/.env`

```env
PORT=5000
MONGO_URI=isi_alamat_mongodb
AUTH_SECRET=teks_acak_minimal_32_karakter
GEMINI_API_KEY=isi_api_key
GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
GEMINI_EMBED_MODEL=gemini-embedding-2
USE_RERANK=true
```

Membuat `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3. Jalankan

Terminal 1 (backend):

```bash
cd server
npm run dev
```

Terminal 2 (frontend):

```bash
npm run dev
```

Buka `http://localhost:5173`.

> Catatan: repositori ini belum menyertakan script pembuat akun HR awal. Untuk database baru, akun HR perlu dibuat terlebih dahulu di koleksi `users` (password di-hash dengan bcrypt, `role: "hr"`).

Kamera dan lokasi hanya berfungsi di `localhost` atau HTTPS.

## Role

| Role | Keterangan |
|---|---|
| `hr` | Akses penuh ke menu HR |
| `manajemen` | Ringkasan dashboard |
| `kepala_bagian` | Data bagiannya sendiri |
| `karyawan` | Data dirinya sendiri |

Bagian: Kitchen, Service/Floor, Facilities & Ambience, Inventory/Admin.

## Keterbatasan
- Sebagian besar endpoint API **belum memeriksa login dan role**. Hanya chatbot dan profil (`/api/me`) yang memeriksanya. Wajib dibereskan sebelum di-hosting.
- Selfie disimpan sebagai foto, belum ada pencocokan wajah.
- PDF hasil scan belum didukung (tanpa OCR).
- Chatbot belum mengingat percakapan sebelumnya dan belum membaca data dari database.
- Belum ada pengujian otomatis.

## Rencana Pengembangan
- [ ] Autentikasi dan otorisasi di seluruh API
- [ ] Pengujian otomatis
- [ ] Chatbot dengan function calling untuk data HR
- [ ] Deployment dengan HTTPS

## Pembuat
Petra Andhika Natanael — [GitHub](https://github.com/Petraa3) · [LinkedIn](https://linkedin.com/in/petraandhikanatanael)
