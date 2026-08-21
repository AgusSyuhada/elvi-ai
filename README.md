# Elvi - Asisten Virtual Cerdas SMPS Muhammadiyah Karimun

**Elvi** (Asisten Virtual Cerdas) adalah asisten virtual berbasis kecerdasan buatan (AI) inovatif yang dilengkapi sistem Retrieval-Augmented Generation (RAG). Aplikasi ini dirancang khusus untuk **SMPS Muhammadiyah Karimun** guna berfungsi sebagai basis pengetahuan pintar dan agen percakapan yang membantu siswa, guru, serta tenaga kependidikan mendapatkan informasi terkait sekolah secara instan.

---

## Tentang Elvi
Elvi menggabungkan antarmuka Frontend React modern dengan Backend Node.js/Express yang tangguh untuk memberikan jawaban yang akurat dan relevan dengan konteks. Dengan memanfaatkan model bahasa Gemini LLM dari Google dan basis data vektor (pgvector) dari Supabase, Elvi dapat "membaca" dokumen sekolah yang diunggah dan konten dari website, sehingga memungkinkannya menjawab pertanyaan berdasarkan basis pengetahuan yang valid.

---

## Fitur Utama

| Fitur | Deskripsi |
| :--- | :--- |
| **AI Chat Assistant** | Obrolan cerdas bertenaga RAG yang menjawab pertanyaan berdasarkan dokumen resmi sekolah. |
| **Manajemen Dokumen** | Administrator dapat mengunggah dokumen basis pengetahuan (PDF, DOCX, XLS, TXT, CSV, MD). |
| **Sinkronisasi Website** | Mengekstrak dan menyinkronkan konten dari situs web resmi sekolah secara otomatis ke dalam memori AI. |
| **Autentikasi Aman** | Sistem masuk (login) yang aman bagi administrator untuk mengelola data dan pengguna. |
| **Manajemen Pengguna** | Mengelola peran dan hak akses untuk berbagai pengguna di dalam aplikasi. |
| **Rotasi API Key** | Rotasi otomatis untuk API Key Gemini agar terhindar dari batas limit harian dan menjaga ketersediaan layanan. |
| **Desain Responsif** | Tampilan antarmuka yang modern (menggunakan Tailwind CSS) dan berjalan lancar di perangkat seluler, tablet, maupun desktop. |

---

## Arsitektur & Teknologi

Aplikasi ini menggunakan arsitektur *client-server* modern yang saling terpisah:
- **Frontend**: Single Page Application (SPA) yang dibangun dengan React dan Vite.
- **Backend**: RESTful API yang dibangun dengan Node.js dan Express.
- **Database**: Supabase (PostgreSQL) untuk data relasional dan `pgvector` untuk menyimpan representasi vektor (embeddings) dari AI.
- **AI Engine**: Google Gemini API yang diorkestrasi melalui kerangka kerja LangChain.

### Daftar Teknologi

**Frontend**
* **Inti**: React 18, TypeScript, Vite
* **Desain Visual**: Tailwind CSS
* **Ikon**: Lucide React
* **Navigasi**: React Router DOM
* **Manajemen State**: React Context & Hooks

**Backend API**
* **Inti**: Node.js, Express, TypeScript
* **AI & RAG**: LangChain, Google Generative AI (Gemini 1.5 Flash/Pro)
* **Database Client**: Supabase JS
* **Pemrosesan Dokumen**: `pdf-parse`, `mammoth` (Word), `xlsx`, `csv-parser`
* **Web Scraping**: Cheerio

**Layanan & Infrastruktur**
* **Database & Auth**: Supabase (PostgreSQL + pgvector)
* **AI Provider**: Google Gemini API
* **Deployment**: Vercel (Frontend), Railway/Render/VPS (Backend)

---

## Panduan Penggunaan

### Prasyarat Instalasi
* Node.js: v18 atau lebih baru
* npm atau yarn
* Akun & Proyek Supabase (dengan ekstensi `pgvector` yang diaktifkan)
* Google Gemini API Key

### Instalasi & Menjalankan Aplikasi

1. **Unduh Repositori (Clone)**
   ```bash
   git clone <url-repositori-anda>
   cd elvi-ai
   ```

2. **Konfigurasi Backend**
   ```bash
   cd backend
   npm install
   ```
   Buat file `.env` di dalam direktori `backend`:
   ```env
   PORT=3000
   SUPABASE_URL=url_proyek_supabase_anda
   SUPABASE_SERVICE_KEY=kunci_rahasia_supabase_anda
   # Anda dapat menambahkan lebih dari satu API key yang dipisahkan dengan koma
   GEMINI_API_KEY=api_key_1,api_key_2 
   ```
   Jalankan server backend:
   ```bash
   npm run dev
   ```

3. **Konfigurasi Frontend**
   ```bash
   cd ../frontend
   npm install
   ```
   Buat file `.env` di dalam direktori `frontend`:
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```
   Jalankan server frontend:
   ```bash
   npm run dev
   ```

4. **Akses Aplikasi**
   Buka peramban (browser) dan kunjungi `http://localhost:5173`.

---

## Alur Kerja Aplikasi

1. **Pemasukan Data**: Administrator mengunggah dokumen atau menautkan URL website sekolah melalui Dasbor Admin.
2. **Pemrosesan Teks**: Sistem backend mengekstrak teks dari file/HTML tersebut, memecahnya menjadi potongan-potongan kecil (chunks), lalu menghasilkan data vektor menggunakan model embedding Gemini.
3. **Penyimpanan**: Potongan teks dan data vektornya disimpan secara aman di dalam Supabase dengan menggunakan ekstensi `pgvector`.
4. **Pertanyaan Pengguna**: Seorang pengguna (siswa/guru) mengajukan pertanyaan melalui antarmuka obrolan.
5. **Pencarian Informasi**: Sistem backend mengubah pertanyaan pengguna menjadi vektor dan melakukan pencarian kemiripan di Supabase untuk menemukan dokumen yang paling relevan.
6. **Pembuatan Jawaban**: Dokumen relevan yang ditemukan, bersama dengan pertanyaan pengguna, dikirimkan ke model AI Gemini untuk dirangkai menjadi jawaban yang sangat akurat dan sesuai dengan konteks sekolah.

---

## Struktur Proyek

```text
elvi-ai/
├── frontend/                  # Aplikasi React
│   ├── src/
│   │   ├── core/                 # Utilitas dan tipe data bersama
│   │   ├── context/              # React Context (Auth, dll.)
│   │   ├── presentation/         # Komponen UI dan Halaman
│   │   └── use-cases/            # Hook untuk logika bisnis
│   ├── index.html
│   └── package.json
│
├── backend/                   # Node.js API
│   ├── src/
│   │   ├── core/                 # Interface dan base class
│   │   ├── infrastructure/       # Repositori database & layanan AI
│   │   ├── presentation/         # Express Controllers & Routes
│   │   └── use-cases/            # Logika RAG, Sinkronisasi Website, dan Upload
│   └── package.json
│
└── README.md                  # Dokumentasi proyek ini
```

---

## Kontribusi

Kontribusi dari pihak manapun sangat diterima! 

1. *Fork* proyek ini
2. Buat *branch* fitur Anda (`git checkout -b feature/FiturLuarBiasa`)
3. Komit perubahan Anda (`git commit -m 'Menambahkan FiturLuarBiasa'`)
4. *Push* ke *branch* (`git push origin feature/FiturLuarBiasa`)
5. Buka *Pull Request* baru

---

Dibuat untuk kebutuhan edukasi dan sistem informasi di SMPS Muhammadiyah Karimun.
