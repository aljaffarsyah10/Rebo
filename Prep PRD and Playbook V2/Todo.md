# Todo & Goals Pengembangan REBO V2

## Tasks Selesai (Completed Tasks)

- [x] perbaiki agar menu kanban tindak lanjut berada dibawah pada sidebar karena yg utama adalah inputannya
- [x] perbaiki ui dan warna dari halaman kanban agar lebih soft dan tidak terlalu mencolok tapi tetap dapat dibedakan
- [x] bisakah dibuat seperti cronjob ataupun sejenisnya, yg akan memberi request ke web rebo atau db nya, soalnya di supabase jika tidak digunakan beberapa waktu nanti akan dinonaktifkan
- [x] Implementasi WhatsApp Gateway Microservice (Baileys Multi-Device) & Deployment ke Render.com
- [x] Rute Web `/qr` beresolusi tinggi dengan auto-refresh untuk kemudahan scan WhatsApp via smartphone
- [x] UI Pengaturan Kontak WhatsApp, Manajemen PIC Pilar, dan Uji Notifikasi Interaktif (`/rebo/admin/kontak`)
- [x] Ekstensi Chrome 'REBO Sync Assistant' (Auto-Fill ZIAPP 1-Click) & Script RPA Auto-Submit (`extensions/rebo-sync-assistant`, `scripts/rpa_ziapp_sync.js`)
- [x] Profil Pengguna Mandiri, Preferensi Notifikasi WA & Worker-Tracking (`/rebo/profile`)
- [x] Grafik Radar / Spider Web Capaian 6 Pilar (Visualisasi Eksekutif Monitoring)
- [x] Batch Upload & Drag-and-Drop Bukti Dukung dengan Auto-Tagging Kategori Dokumen
- [x] Sticky Summary & Auto-Save Draft Indikator pada Form LKE (Penyimpanan lokal otomatis & Bilah Ringkasan Melayang)
- [x] Export LKE Terformat Resmi (Excel Resmi Standar PermenPAN-RB & Cetak PDF Ringkasan Eksekutif BPS Sitaro)

---

## Roadmap & Todo Integrasi Notifikasi WhatsApp (REBO WA Gateway)

### 1. Konfigurasi Lingkungan & Konektivitas

- [x] **Setup WhatsApp Gateway Service:** Engine Baileys + Express REST API di `services/wa-gateway`.
- [x] **Pemasangan QR Scanner Web UI:** Endpoint `/qr` untuk kemudahan pairing akun WhatsApp bot.
- [x] **Konfigurasi Environment Variables:**
  - Tambahkan `WHATSAPP_GATEWAY_URL` di `.env.local` lokal dan Vercel Environment Variables (`https://<nama-service>.onrender.com`).
  - Tambahkan `WHATSAPP_API_KEY` (opsional jika mengaktifkan proteksi API key).
- [x] **Keep-Alive Worker untuk Render Free Tier:**
  - Pasang ping otomatis via GitHub Actions (`.github/workflows/keep_alive.yml`), script `scripts/keep_alive.js`, dan route API `/api/cron/keep-alive` ke endpoint `https://<nama-service>.onrender.com/health` tiap 12 menit agar instance gateway tidak tertidur (_sleep_) 24/7 dan Supabase tetap aktif.

### 2. Pengelolaan Data Nomor HP & Profil Pengguna

- [x] **Kolom Nomor Telepon & Schema Tabel Kontak:**
  - Tambahkan tabel `public.kontak_pilar` dan field `telepon` / `no_wa` pada tabel `public.users` Supabase.
  - Sediakan helper resolver phone mapping di `src/lib/notifications/contacts.ts`.
- [x] **Mapping Nomor PIC per Pilar / Unit Kerja:**
  - Konfigurasi nomor kontak default untuk tiap pilar (Pilar 1 s.d. Pilar 6) dan nomor hotline Tim Verifikator internal BPS Sitaro.

### 3. Otomasi Pengiriman Pesan (Triggers & Templates)

- [x] **Notifikasi Submit Bukti Dukung (PIC ➔ Verifikator):**
  - Kirim pesan ke Verifikator saat PIC mengunggah / mengajukan bukti dukung baru.
  - _Isi Template:_ Nama Pilar, Nomor Indikator, Judul Bukti Dukung, Tautan Form Verifikasi.
- [x] **Notifikasi Approval / Disetujui (Verifikator ➔ PIC):**
  - Kirim konfirmasi ke PIC saat bukti dukung disetujui (Status `DONE` / `VERIFIED`).
  - _Isi Template:_ Pemberitahuan lolos verifikasi internal & ucapan apresiasi.
- [x] **Notifikasi Penolakan / Perlu Revisi (Verifikator ➔ PIC):**
  - Kirim notifikasi prioritas tinggi ke PIC saat bukti ditolak dengan status `REVISION_REQUIRED`.
  - _Isi Template:_ Rincian catatan revisi verifikator + tenggat waktu perbaikan + link langsung ke indikator terkait.
- [x] **Notifikasi Pengingat Deadline & Rekapitulasi Berkala:**
  - Pengingat otomatis H-30, H-14, H-7, H-3, H-1 menjelang batas waktu evaluasi jika masih ada indikator berstatus `Belum Diisi` atau `Perlu Revisi`.
  - Rekap mingguan progres pilar ke Admin / Pimpinan BPS Sitaro.
  - Implementasi engine: `src/lib/notifications/reminders.ts`, API endpoint `/api/cron/wa-reminders`, dan CLI runner `scripts/send_wa_reminders.js`.

### 4. Pengujian & Observabilitas

- [x] **UI Pengaturan Kontak WhatsApp, Manajemen PIC Pilar, & Uji Notifikasi Interaktif:**
  - Halaman `/rebo/admin/kontak` terintegrasi dengan Live Status Indicator WhatsApp Gateway, tombol tautkan perangkat `/qr`, panel aksi manual admin (Pengingat Deadline & Rekap Mingguan), serta tombol Uji Kirim WA interaktif pada tiap kontak PIC.
- [x] **Uji Coba Pengiriman Pesan Nyata (End-to-End):**
  - Jalankan script uji `node scripts/test_wa_gateway.js <nomor_tujuan>` atau gunakan tombol "Uji Kirim WA" pada antarmuka admin untuk memverifikasi bot dapat mengirimkan template notifikasi interaktif ke nomor pengguna.
- [x] **Audit Log & Fallback Notifikasi:**
  - Rekam riwayat status pengiriman pesan (Berhasil / Gagal) ke tabel `audit_log` di Supabase.
  - Sediakan fallback graceful (jika gateway offline, aksi web tetap sukses dan tidak membekukan user interface).

---

## Goals & Roadmap Fitur Diferensiasi & Jembatan ke Web Pusat (ZIAPP)

### 1. Jembatan Sinkronisasi & Auto-Submit ke Web Pusat (ZIAPP)

- [x] **Riset & Pemetaan Struktur Form Web Pusat (ZIAPP):** Analisis field input, alur login, struktur indikator, dan format data yang dibutuhkan pada portal evaluasi ZIAPP.
- [x] **Pengembangan Fitur Auto-Fill / Auto-Submit:**
  - [x] **Opsi Utama (Ekstensi Chrome / Script Helper):** Buat ekstensi peramban ringan "REBO Sync Assistant" yang membaca data link REBO dan mengisikan form Web Pusat ZIAPP dengan 1 klik.
  - [x] **Opsi Alternatif (Headless Bot / RPA Service):** Skrip otomasi Puppeteer/Playwright untuk submit batch data terverifikasi jika tidak terhalang CAPTCHA/SSO.
- [x] **Status & Log Pengiriman ke ZIAPP:**
  - [x] Tambahkan status badge pada tiap indikator: `Draft` ➔ `Verified Internal` ➔ `Siap Kirim ke ZIAPP` ➔ `Tersinkron ke ZIAPP`.
  - [x] Catat log pengiriman (waktu submit, PIC pengirim, tautan yang dikirimkan).

### 2. Fitur Unggulan Pra-Pengumpulan (Pre-Audit & Quality Assurance)

- [x] **Google Drive Link & Permission Health Checker:**
  - [x] Validasi otomatis apakah link GDrive aktif dan memiliki status izin akses publik/dapat dibaca oleh penilai (_Anyone with link can view_), bukan terkunci (_Restricted_).
- [x] **Checklist Dokumen Wajib per Indikator (QA Checklist):**
  - [x] Buat daftar periksa dokumen minimal (Undangan, Daftar Hadir, Notula, Laporan, Dokumentasi) sebelum indikator diizinkan berstatus siap kirim ke pusat.
- [x] **Simulasi Nilai & Gap Analysis (Predikat WBK/WBBM):**
  - [x] Hitung estimasi skor akhir berdasarkan bukti yang sudah valid serta tandai indikator berbobot tinggi yang belum optimal.

### 3. Otomasi Pengingat & Tindak Lanjut

- [x] **Early Warning Deadline System:**
  - [x] Notifikasi pengingat otomatis (jadwal H-30, H-14, H-7, H-3, H-1 jelang batas pengumpulan pusat) untuk PIC pilar yang indikatornya belum lengkap.
- [x] **Auto-Card Kanban dari Catatan Revisi:**
  - [x] Setiap catatan penolakan/revisi dari verifikator internal otomatis terbuat sebagai kartu tugas di Kanban Board tindak lanjut dengan sinkronisasi `revalidatePath('/rebo/kanban')`, deep-link navigasi langsung `/rebo/formRB/[pilarId]?indikator=[id]#indikator-[id]`, serta badge penanda "Auto-Generated dari Catatan Reviu" beserta timestamp.

---

## 🚀 Usulan Pembaruan, Perbaikan & Fitur Baru untuk REBO Lebih Baik

### 1. Profil Pengguna Mandiri & Notifikasi Personal (Self-Managed User Profile)

- [x] **Halaman / Modal Profil Pengguna (`/rebo/profile`):**
  - [x] Sediakan form bagi setiap pegawai untuk mengisi & memperbarui nomor WhatsApp pribadinya (validasi otomatis format `628xxx`).
  - [x] Pemilihan pilar penugasan utama (Pilar 1 s.d. Pilar 6) dan peran kerja (Operator Pilar, Koordinator, Verifikator, Pimpinan).
  - [x] Pengaturan preferensi notifikasi (toggle on/off notifikasi WA: saat bukti disetujui, saat perlu revisi, pengingat deadline).
- [x] **Worker-Tracking (Notifikasi Langsung ke Pengunggah Bukti):**
  - [x] Simpan `submitted_by_user_id`, `submitted_by_name`, dan `submitted_by_phone` pada tiap pengunggahan bukti dukung.
  - [x] Arahkan notifikasi hasil verifikasi (Disetujui / Perlu Revisi) **langsung ke nomor WhatsApp pegawai yang mengunggah berkas tersebut**, bukan hanya nomor umum koordinator pilar.

### 2. Peningkatan Pengalaman Pengguna Form Bukti Dukung (Form RB & Input)

- [x] **Inline Document Preview (Modal Pratinjau Terpadu):**
  - [x] Pratinjau langsung file PDF, gambar, dan dokumen Google Drive di dalam aplikasi REBO tanpa harus membuka tab baru browser.
- [x] **Batch Upload & Drag-and-Drop Bukti Dukung:**
  - [x] Pengunggahan multi-berkas sekaligus dengan progress bar status upload dan auto-tagging kategori dokumen (Undangan, Notula, Daftar Hadir, Laporan, Dokumentasi Foto).
- [x] **Sticky Summary & Auto-Save Indikator:**
  - [x] Header ringkasan skor dan progres yang tetap terlihat saat pengguna menggulir (scroll) halaman form yang panjang.
  - [x] Penyimpanan draf otomatis (auto-save draft) agar isian catatan atau link tidak hilang saat koneksi internet terputus.

### 3. Visualisasi Eksekutif & Simulasi Predikat WBK/WBBM (Monitoring)

- [x] **Grafik Radar / Spider Web Capaian 6 Pilar:**
  - [x] Tambahkan visualisasi grafik radar pada dashboard Overview & Monitoring untuk membandingkan capaian nilai riil vs target bobot maksimal di 6 pilar.
- [x] **Simulasi & Gap Analysis Predikat WBK/WBBM:**
  - [x] Panel kalkulator predikat WBK: menghitung proyeksi total nilai dan menampilkan indikator-indikator prioritas berbobot tinggi yang belum optimal.
  - [x] Notifikasi status kelayakan: Memberikan sinyal apakah satker sudah memenuhi syarat minimal WBK (Nilai total $\ge 75.00$ dan tidak ada pilar di bawah batas ambang).
- [x] **Export LKE Terformat Resmi (Excel & PDF Eksekutif):**
  - [x] Ekspor template lembar kerja evaluasi lengkap sesuai standar format PermenPAN-RB / BPS RI dengan header resmi, kop surat, dan tandatangan digital pimpinan.

### 4. Optimalisasi Kanban Board & Kolaborasi Tim

- [x] **Filter Cepat "Tugas Saya" (My Tasks):**
  - [x] Tombol filter 1-klik di papan Kanban untuk memfilter kartu revisi yang khusus ditugaskan kepada pegawai yang sedang login.
- [x] **Thread Diskusi Singkat pada Kartu Revisi:**
  - [x] Kolom chat/komentar internal antara Verifikator dan Operator di dalam kartu Kanban untuk mengklarifikasi poin perbaikan sebelum berkas diunggah ulang.
- [x] **Visual SLA / Countdown Timer Batas Perbaikan:**
  - [x] Badge penanda batas waktu tindak lanjut (misal: _"Sisa 3 hari"_ berwarna kuning, _"Mendekati Batas"_ oranye, _"Terlewat"_ merah).

### 5. Pengelolaan Arsip Digital & Knowledge Base

- [x] **Instant Search & Multi-Tag Filtering Arsip:**
  - [x] Pencarian cepat real-time berdasarkan judul dokumen, kategori arsip (SK, SOP, Laporan, Paparan, Inovasi), dan tahun periode.
- [x] **Download All Bundle (Export Arsip Tahunan ZIP):**
  - [x] Fitur unduh seluruh berkas arsip resmi dalam satu arsip ZIP terkompresi untuk kemudahan penyerahan ke Tim Penilai Internal (TPI) Pusat.

### 6. Keamanan, Audit Log & Antarmuka Responsif

- [x] **Audit Trail Filter & Export CSV:**
  - [x] Fitur filter log aktivitas berdasarkan rentang tanggal, nama pengguna, jenis aktivitas (Upload, Verifikasi, Pengiriman WA), dan ekspor laporan riwayat ke CSV/Excel.
  - [x] Pencatatan IP address dan perangkat akses untuk kepatuhan tata kelola keamanan informasi (ISO 27001).
- [x] **Penyempurnaan Mode Gelap & Tampilan Mobile Tablet:**
  - [x] Penyesuaian kontras warna dan kenyamanan membaca teks panjang pada Dark Mode.
  - [x] Optimalisasi layout tabel dan kartu saat dibuka dari smartphone petugas di lapangan.

### 7. Showcase Inovasi Pelayanan & Bukti Dampak Nyata (Game Changer TPN)

- [x] **Modul Showcase Inovasi Pelayanan Publik & Reform:**
  - [x] Halaman khusus dokumentasi inovasi unggulan BPS Kabupaten Kepulauan Sitaro (misal: inovasi PST, layanan data statistik daerah, dsb.).
  - [x] Analisis dampak sebelum vs sesudah (_Before vs After Impact Assessment_), grafik utilisasi pengguna layanan, dan testimoni pengguna.
  - [x] Ekspor infografis / one-pager profil inovasi untuk paparan di hadapan Tim Penilai Nasional (TPN KemenPAN-RB).
- [x] **Integrasi Indeks Kepuasan Masyarakat (IKM) & Survei Persepsi Anti Korupsi (IPAK):**
  - [x] Input data dan visualisasi tren berkala hasil survei pelayanan publik (Pilar 6) dan persepsi integritas (Pilar 5).
  - [x] Perhitungan otomatis skor ketercapaian target minimal IKM/IPAK untuk pemenuhan syarat mutlak WBK/WBBM.
- [x] **Matriks Mitigasi Risiko & SPIP (Pilar 5 Pengawasan):**
  - [x] Tabel interaktif pemetaan titik rawan gratifikasi/fraud dan rencana aksi pengendalian intern.

### 8. Peningkatan Menu Informasi RB, Regulasi & Panduan Pegawai

- [x] **Timeline & Roadmap Interaktif Tahapan ZI BPS Sitaro:**
  - [x] Visual progress bar tahapan evaluasi tahunan: Pencanangan ➔ Pengisian LKE Mandiri ➔ Penilaian Internal (TPI) ➔ Desk Evaluation TPN ➔ Verifikasi Lapangan.
- [x] **Kamus & Glosarium Digital Reformasi Birokrasi:**
  - [x] Glosarium istilah penting ZI/RB (PMPRB, LKE, Komponen Pengungkit, Komponen Hasil, WBK, WBBM, TPI BPS RI, TPN KemenPAN-RB) untuk mempermudah pegawai baru.
- [x] **Pusat Template & Format Baku Bukti Dukung (Standard Template Hub):**
  - [x] Unduhan langsung template standar BPS Sitaro (Format Surat Undangan, Format Notula Rapat resmi, Daftar Hadir Standar, Laporan Monev, dan Format Dokumentasi Kegiatan).

### 9. Otomasi Google Drive Generator & Cloud Storage

- [x] **Integrasi Penuh Google Drive API (1-Click Folder Structure Generation):**
  - [x] Sambungkan service account Google Workspace BPS Sitaro agar menu Generator GDrive dapat membuat folder bertingkat (Area ➔ Pilar ➔ Indikator) langsung di Google Drive secara riil.
  - [x] Otomasi penyetelan hak akses: Memastikan folder dan file otomatis berstatus _"Anyone with link can view"_ agar tautan tidak ditolak penilai pusat.
- [x] **Drive Storage & Health Monitor:**
  - [x] Pengecekan kuota Google Drive instansi dan validasi berkala jika ada tautan Google Drive yang terhapus atau dipindahkan (_broken links detector_).

### 10. Manajemen Siklus Tahunan & Fleksibilitas Master Data LKE

- [x] **Wizard Setup Periode Baru (1-Click Period Setup / Clone):**
  - [x] Fitur duplikasi seluruh indikator dan struktur LKE dari tahun sebelumnya ke tahun baru dengan 1 klik, sehingga admin tidak perlu input manual dari awal.
  - [x] Pengaturan jadwal cutoff dan auto-lock periode (kunci otomatis edit saat masa penilaian mandiri telah berakhir).
- [x] **Editor Bobot & Rumus Dinamis:**
  - [x] Fleksibilitas penyesuaian bobot pilar/indikator jika KemenPAN-RB atau BPS RI memperbarui peraturan/juknis LKE PMPRB terbaru.

### 11. Asisten AI & Quality Control Penilaian Mandiri (Smart LKE Assistant)

- [x] **AI Completeness & Consistency Checker:**
  - [x] Analisis teks otomatis menggunakan LLM/AI untuk memeriksa apakah deskripsi penjelasan bukti dukung yang diinput operator sudah benar-benar menjawab esensi pertanyaan LKE sebelum diajukan ke Verifikator.
  - [x] Peringatan dini jika narasi terlalu singkat, tidak relevan, atau tidak menyebutkan nomor surat/dokumen yang dilampirkan.
- [x] **AI Metadata Extractor Dokumen Bukti:**
  - [x] Ekstraksi otomatis nomor surat, tanggal kegiatan, dan penandatangan dari berkas PDF/foto bukti dukung.
  - [x] Validasi otomatis untuk memastikan tanggal berkas berada dalam rentang tahun periode evaluasi yang aktif (mencegah salah unggah dokumen kadaluarsa).
- [x] **Smart Suggestion Bukti Dukung Serupa:**
  - [x] Rekomendasi otomatis contoh dokumen bukti dukung berkualitas tinggi dari indikator serupa di tahun-tahun sebelumnya yang telah terbukti disetujui tanpa revisi oleh TPI.

### 12. Kolaborasi Tim, Jadwal Aksi & Notulen Digital (Collaboration Hub)

- [x] **Kalender Jadwal Aksi & Rencana Kerja Tim ZI/RB:**
  - [x] Kalender interaktif terpadu untuk memantau jadwal rapat koordinasi pilar, jadwal sosialisasi internal, dan batas waktu pengumpulan bukti.
  - [x] Integrasi pengingat otomatis ke WhatsApp peserta rapat H-1 sebelum agenda dimulai (termasuk 1-klik Instant WA Dispatcher).
- [x] **Notulen Rapat Digital & Auto-Task Assignment:**
  - [x] Formulir pencatatan notulen rapat berkala tim ZI/RB di dalam aplikasi.
  - [x] Pembuatan butir kesepakatan rapat yang otomatis berubah menjadi tugas tindak lanjut di papan Kanban dan mengirim rincian tugas ke nomor WA pegawai yang ditugaskan.
- [x] **Broadcast Pengumuman Internal Satu-Arah:**
  - [x] Fitur kirim pengumuman penting / arahan pimpinan BPS Sitaro secara serentak ke seluruh koordinator pilar via WhatsApp bot dan banner dinamis pada Beranda REBO.

### 13. Manajemen Pelayanan Publik, Suara Konsumen & Pengaduan (Voice of Customer)

- [x] **Generator QR Code Meja Layanan PST (Pelayanan Statistik Terpadu):**
  - [x] Pembuat QR Code siap cetak (desain resmi BPS) untuk diletakkan di ruang resepsionis/PST agar tamu/responden dapat langsung memindai dan mengisi survei kepuasan lewat ponsel.
- [x] **Kanal Pengaduan & Whistleblowing System (WBS) Internal:**
  - [x] Formulir pengaduan masyarakat / pegawai yang aman, terenkripsi, dan dapat diisi secara anonim untuk mendukung pemenuhan bukti dukung Pilar 5 (Penguatan Pengawasan).
  - [x] Notifikasi langsung ke Tim Kepatuhan Internal saat ada laporan pengaduan masuk.
- [x] **Analisis Sentimen & Word Cloud Kepuasan Konsumen:**
  - [x] Visualisasi analisis kata kunci (_word cloud_) dan sentimen positif/negatif dari kritik dan saran pengunjung PST untuk bahan evaluasi berkala pimpinan.

### 14. PWA Lanjutan, Offline-First & Kecepatan Unggah Berkas

- [x] **Penyimpanan Draf Offline (IndexedDB / Local-First):**
  - [x] Operator tetap dapat mengetik narasi jawaban LKE dan mengisi tautan saat koneksi internet kepulauan sedang bermasalah atau mati listrik; data tersimpan otomatis di browser lokal dan tersinkron ke cloud begitu online.
- [x] **Image & File Compressor Otomatis Sebelum Upload:**
  - [x] Kompresi berkas gambar/foto dokumentasi dan dokumen pindaian di sisi peramban (client-side) sebelum diunggah ke Google Drive guna menghemat kuota penyimpanan dan mempercepat proses upload.
- [x] **PWA Quick Action Shortcuts:**
  - [x] Tombol pintas saat ikon aplikasi REBO ditekan lama di layar beranda ponsel: _"Upload Bukti Cepat"_, _"Cek Status Indikator Saya"_, dan _"Buka Kanban"_.

### 15. Gamifikasi, Motivasi & Papan Apresiasi Tim Kerja (Recognition Hub)

- [x] **Leaderboard Progresivitas & Kepatuhan 6 Pilar:**
  - [x] Papan peringkat sehat antar-pilar yang menampilkan pilar tercepat dalam menyelesaikan verifikasi berkas 100% dan pilar dengan tingkat revisi terendah.
- [x] **Lencana Penghargaan Digital (Achievement Badges):**
  - [x] Pemberian badge apresiasi otomatis di profil tim kerja (contoh: _"Pilar Terdisiplin"_, _"Zero Revision Champion"_, _"Dokumen Terlengkap"_).
  - [x] Notifikasi apresiasi dari Kepala BPS Sitaro ke grup tim kerja atas pencapaian milestone penting.

### 16. Replikasi Antar-Satker & Ketahanan Cadangan Data (Multi-Tenant & Disaster Recovery)

- [x] **Kesiapan Multi-Satker (Replikasi BPS Kabupaten/Kota Lain):**
  - [x] Struktur konfigurasi profil instansi modular sehingga sistem REBO dapat direplikasi dan digunakan oleh BPS Kabupaten/Kota lain di Sulawesi Utara maupun nasional dengan mudah.
- [x] **Automated Cloud Backup & Disaster Recovery:**
  - [x] Penjadwalan cadangan otomatis (_automated snapshot backup_) basis data Supabase berkala ke Google Cloud Storage / Amazon S3.
  - [x] Tombol 1-klik untuk validasi integritas data cadangan dan pemulihan darurat (_disaster recovery verification_).

### 17. Manajemen Integritas Pegawai & Kepatuhan LHKPN/LHKASN (Pilar 5 & 3)

- [x] **Pelacak Kepatuhan e-LHKPN & e-LHKASN (100% Compliance Tracker):**
  - [x] Dashboard pemantauan status penyampaian bukti tanda terima pelaporan harta kekayaan seluruh pejabat dan ASN BPS Sitaro sebelum batas akhir 31 Maret.
  - [x] Pengingat otomatis via WhatsApp (H-30, H-14, H-7) kepada pegawai yang belum mengunggah bukti lapor LHKPN/LHKASN.
- [x] **Matriks Kepatuhan Disiplin & Kode Etik ASN:**
  - [x] Perekaman bukti dukung nihil penjatuhan hukuman disiplin tingkat sedang/berat (syarat mutlak kelolosan predikat WBK).
- [x] **Unit Pengendalian Gratifikasi (UPG) & Rekonsiliasi KPK:**
  - [x] Formulir online pelaporan penolakan / penerimaan gratifikasi pegawai yang terhubung langsung dengan alur verifikasi Tim Kepatuhan Internal BPS Sitaro.

### 18. Aksesibilitas, Disabilitas & Ramah Difabel pada PST (Pilar 6 Pelayanan Publik)

- [x] **Katalog Fasilitas Ramah Kelompok Rentan & Difabel:**
  - [x] Dokumentasi sarana-prasarana inklusif ruang Pelayanan Statistik Terpadu (PST): jalur pemandu (_guiding block_), kursi roda, ruang laktasi, toilet difabel, formulir huruf braille, dan alat bantu dengar.
- [x] **Widget Aksesibilitas Web (Text-to-Speech & Font Resizer):**
  - [x] Integrasi alat bantu aksesibilitas pada formulir survei publik dan portal REBO untuk pengunjung disabilitas sesuai standar WCAG 2.1.
- [x] **Katalog Standar Pelayanan & Maklumat Pelayanan Digital:**
  - [x] Tampilan interaktif Standar Pelayanan (SP) untuk seluruh produk data statistik BPS, alur kompensasi keterlambatan layanan, dan Maklumat Pelayanan BPS Sitaro.

### 19. Executive Command Center & Generator Slide Paparan TPN (Pimpinan)

- [x] **Executive Command Center (Mode Layar TV / Big Screen Display):**
  - [x] Tampilan dasbor visual layar penuh (_kiosk mode_) untuk monitor TV lobi kantor / ruang kerja Kepala BPS yang memutar rotasi realtime: progres 6 pilar, skor IKM/IPAK, hitung mundur batas waktu, dan capaian inovasi.
- [x] **One-Click Presentation Deck Generator (Ekspor Slide PPTX):**
  - [x] Pembuatan berkas presentasi PowerPoint (.pptx) paparan ZI BPS Sitaro secara otomatis dari data dan grafik riil sistem REBO untuk dipaparkan di hadapan Tim Penilai Nasional (TPN).
- [x] **Analisis Tren Kinerja Antar-Tahun (Multi-Year Trend Analysis):**
  - [x] Grafik komparasi perkembangan skor LKE antar-periode (2024, 2025, 2026) untuk membuktikan adanya perbaikan berkelanjutan (_continuous improvement_).

### 20. Keamanan Lanjutan, Watermarking & Perlindungan Privasi (Data Shield)

- [x] **Watermarking Otomatis Berkas Bukti Dukung:**
  - [x] Penambahan watermark otomatis (_"HANYA UNTUK PENILAIAN ZI BPS SITARO - TAHUN [YYYY] • RAHASIA KEDINASAN"_) pada pratinjau dokumen PDF untuk mencegah kebocoran atau penyalahgunaan berkas kedinasan.
- [x] **Session Auto-Timeout & Suspicious Login Alert:**
  - [x] Penguncian sesi otomatis setelah inaktivitas 30 menit saat diakses dari komputer bersama (_shared PC kantor_), serta notifikasi peringatan jika ada login dari perangkat asing.
- [x] **Enkripsi File Sensitif (Doc Shield):**
  - [x] Enkripsi berkas dokumen pemeriksaan internal dan laporan keuangan sebelum disimpan ke cloud storage.

### 21. Manajemen Anggaran & Rencana Aksi ZI (Resource & Efficiency Tracking)

- [x] **Pelacak Anggaran & Realisasi Kegiatan ZI/RB:**
  - [x] Monitoring penyerapan anggaran pendukung reformasi birokrasi (sosialisasi internal, survei kepuasan, pengadaan sarana PST, pakaian tim kerja).
- [x] **Indikator Efisiensi & Dampak Paperless (Paperless Metric):**
  - [x] Metrik penghitungan estimasi penghematan lembar kertas dan biaya cetak (_paperless cost savings_) berkat digitalisasi penuh dokumen bukti dukung pada aplikasi REBO V2.

---

## 🛠️ Prioritas Perbaikan Fitur & Menu Eksisting (Hardening Berdasarkan Hasil Testing)

_Catatan: Fokus pada pematangan, perbaikan bug/friction, ketahanan sistem (resilience), dan penyempurnaan fitur yang telah ada tanpa menambah menu baru._

### 1. Perbaikan & Ketahanan Notifikasi WhatsApp (`/rebo/admin/kontak`)

- [x] **Penanganan Cold Start / Sleep Gateway Render:**
  - [x] Tambahkan indikator visual loading/spinner saat tombol "Uji Kirim WA" atau submit bukti diklik ketika gateway baru bangun dari sleep, agar pengguna tidak mengira tombol macet.
  - [x] Tingkatkan toleransi timeout dari 5 detik menjadi 8-10 detik untuk panggilan pertama setelah periode idle.
- [x] **Auto-Refresh Status Koneksi Gateway:**
  - [x] Implementasikan auto-polling (interval 30-45 detik) pada card status di `/rebo/admin/kontak` sehingga saat QR code baru dipindai di tab `/qr`, status di antarmuka admin langsung berubah hijau (🟢 Terhubung) secara otomatis tanpa perlu refresh manual.
- [x] **Sanitasi & Validasi Input Nomor WhatsApp:**
  - [x] Terapkan pembersihan otomatis karakter non-angka (spasi, tanda hubung `-`, tanda kurung `()`) dan normalisasi otomatis prefix `08...`, `+62...` menjadi format standar internasional `628...` sebelum data kontak disimpan ke Supabase.

### 2. Perbaikan Menu Formulir Bukti Dukung (Form RB & Input Bukti)

- [x] **Validasi Tautan Google Drive:**
  - [x] Tambahkan validasi regex URL saat operator menginput link bukti dukung (memastikan format diawali `https://drive.google.com/...` dan bukan link lokal/kosong).
  - [x] Peringatan dini jika link yang dimasukkan adalah link pencarian atau link folder padahal yang diminta berkas spesifik.
- [x] **Pencegahan Double-Submit & Feedback Simpan:**
  - [x] Disable tombol submit dan tampilkan status _"Menyimpan..."_ secara instan saat operator mengunggah dokumen bukti dukung untuk mencegah duplikasi record akibat klik ganda.
  - [x] Pastikan modal input tertutup otomatis dan daftar bukti dukung langsung ter-refresh secara mulus tanpa kedip (_optimistic update_).
- [x] **Optimasi Rendering Daftar Indikator Panjang:**
  - [x] Optimasi komponen tabel indikator pada pilar dengan jumlah pertanyaan banyak (misal Pilar 3 & Pilar 5) agar scroll dan navigasi tetap lancar di laptop/perangkat berspesifikasi rendah.

### 3. Perbaikan Papan Kanban Tindak Lanjut (`/rebo/kanban`)

- [x] **Penanganan Catatan Revisi Berteks Panjang:**
  - [x] Batasi tinggi kartu tugas (clamping text maksimal 3-4 baris) dengan tombol _"Lihat Selengkapnya"_ / modal detail agar kartu dengan catatan verifikator yang panjang tidak merusak proporsi tata letak kolom Kanban.
- [x] **Status Sinkronisasi Drag-and-Drop Real-Time:**
  - [x] Pastikan perpindahan kartu antar kolom (To Do ➔ In Progress ➔ Done) langsung memperbarui status di database dengan feedback toast ringkas dan mekanisme rollback jika terjadi gangguan koneksi.
- [x] **Penyempurnaan Empty State Kolom:**
  - [x] Berikan visualisasi dan teks placeholder yang ramah pada kolom yang kosong (contoh: _"Bagus! Tidak ada catatan revisi yang tertunda"_ pada kolom To Do).

### 4. Perbaikan Menu Monitoring & Siklus Periode (`/rebo/monitoring` & `/rebo/admin/periode`)

- [x] **Penanganan Kasus Nilai Nol / Pembagian Nol (NaN Handling):**
  - [x] Pastikan rumus kalkulasi persentase pada komponen diagram dan tabel ringkasan aman dari pembagian nol (`0 / 0`) jika periode baru belum memiliki indikator, sehingga tidak memunculkan teks `NaN%` atau error komputasi.
- [x] **Format Hasil Ekspor Excel LKE:**
  - [x] Sertakan tahun periode evaluasi dan timestamp pada nama berkas hasil unduhan (contoh: `LKE_BPS_Sitaro_2026_Generated_YYYYMMDD.xlsx`).
  - [x] Rapikan lebar kolom, text-wrapping, dan pewarnaan header tabel hasil ekspor agar langsung siap cetak/presentasikan ke tim penilai tanpa perlu format ulang di Microsoft Excel.
- [x] **Konsistensi Sinkronisasi Periode Global:**
  - [x] Pastikan saat Admin mengubah status periode aktif di `/rebo/admin/periode`, seluruh halaman (Monitoring, Overview, Form RB, dan Kanban) langsung membaca periode tersebut tanpa memerlukan logout-login ulang.

### 5. Perbaikan Menu Informasi RB & Katalog Arsip (`/rebo/informasi` & `/rebo/arsip`)

- [x] **Penanganan Broken Link Berkas Arsip:**
  - [x] Jika suatu tautan file arsip Google Drive eksternal memerlukan izin akses (_Request Access_) atau terhapus, berikan badge penanda khusus _"Periksa Izin Akses"_ agar admin dapat segera memperbaikinya.
- [x] **Responsivitas Filter Kategori Arsip:**
  - [x] Pastikan filter kategori (SK, SOP, Laporan, Paparan) berjalan secara instan di sisi klien (_client-side fast filter_) tanpa membuat browser me-reload halaman dari awal.

### 6. Perbaikan Autentikasi, Keamanan Sesi & Konsistensi UI

- [x] **Kelancaran Redirect Pasca Login (Clerk):**
  - [x] Pastikan alur setelah sign-in dari `/auth/sign-in` selalu mendarat langsung di `/rebo/overview` tanpa jeda layar kosong (_white flash_).
- [x] **Perlindungan Akses Menu Admin (RBAC View):**
  - [x] Sembunyikan navigasi menu administratif (Manajemen Pengguna, Manajemen Periode, Generator GDrive, Audit Log, Notifikasi WA) untuk akun dengan peran non-admin/tamu agar menu samping tetap ringkas dan tidak memicu akses tidak berizin.
- [x] **Penyelarasan Warna & Tipografi Mobile:**
  - [x] Terapkan palet warna lembut (_calm-soft neutral palette_) yang konsisten pada seluruh dialog konfirmasi dan modal formulir, serta sesuaikan padding kartu pada layar ponsel agar teks tidak terpotong di tepi layar.

### 7. Hasil Pengujian Nyata & Temuan Hardening (Live Testing Findings)

- [x] **Sesi WhatsApp Baileys Persisten di Database (Supabase Session Store):**
  - [x] _Temuan Pengujian:_ Render free-tier memiliki sistem berkas sementara (_ephemeral_), sehingga saat instance restart atau cold start, kredensial lokal di folder `auth_info/` dapat terhapus dan mengembalikan status `connected: false`.
  - [x] _Rencana Perbaikan:_ Buat adaptor penyimpanan sesi Baileys langsung ke tabel Supabase (`public.wa_auth_session`), sehingga sekali QR code dipindai, status login WhatsApp akan **abadi dan tersimpan permanen di cloud**, tidak pernah hilang walau Render restart atau di-redeploy. _(Kode & migrasi sudah diimplementasikan; pastikan env var `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` diset di dashboard Render)._
- [x] **Toleransi Latensi Cold-Start Render (Uji Latensi 17.6 Detik):**
  - [x] _Temuan Pengujian:_ Pengujian _keep-alive_ langsung mencatat latensi cold-start Render mencapai 17.590 ms (17,6 detik) saat pertama kali dibangunkan dari status _sleep_.
  - [x] _Rencana Perbaikan:_ Tingkatkan timeout fetch gateway pada server actions menjadi 25 detik, dan sediakan teks status progresif di antarmuka web (_"Menghubungkan ke WhatsApp Gateway... Harap tunggu sebentar"_).
- [x] **Deklarasi Eksplisit Dynamic Rendering (`force-dynamic`):**
  - [x] _Temuan Pengujian:_ Build Next.js mencatat peringatan `Dynamic server usage: Route couldn't be rendered statically because it used cookies` pada halaman yang membaca sesi Clerk.
  - [x] _Rencana Perbaikan:_ Deklarasikan `export const dynamic = 'force-dynamic'` secara eksplisit pada rute yang menggunakan sesi Clerk untuk mencegah build fallback warnings.
- [x] **Pembersihan ESLint Warnings & React Hook Dependencies:**
  - [x] _Temuan Pengujian:_ Terdeteksi beberapa warning variabel tidak terpakai dan missing dependency array di `GdriveGeneratorClient.tsx` (`loadStorageStats`) dan `KontakManagerClient.tsx` (`formattedWa`).
  - [x] _Rencana Perbaikan:_ Perbaiki dependency array pada `useEffect` dan bersihkan import/variabel yang tidak terpakai agar konsol peramban bersih tanpa noise.
- [x] **Proteksi Horizontal Overflow pada Tabel Mobile:**
  - [x] _Temuan Pengujian:_ Tabel indikator pertanyaan dengan opsi skor di Form RB berisiko menyebabkan geser layar (_horizontal scroll shift_) pada smartphone layar kecil (< 375px).
  - [x] _Rencana Perbaikan:_ Pasang kelas `w-full max-w-full overflow-x-auto` dengan pembungkus card responsif agar hanya tabel yang bergulir dan layout navigasi tetap terkunci rapi.

### 8. Arsitektur Otomasi Penuh Berbasis Redis (Redis Message Queue, Background Worker & Automated Notification Engine)

_Tujuan: Menghilangkan ketergantungan pada pembukaan manual `wa.me` peramban. Seluruh notifikasi (Uji Coba WA, Revisi Berkas, Persetujuan Bukti, Peringatan Tenggat Waktu, Notulen, dan Pesan Sistem Lainnya) dialihkan melalui antrean pesan Redis dan dieksekusi secara otomatis oleh background worker di latar belakang._

- [x] **Pondasi Klien Redis Terpadu (Dual-Mode Serverless & Long-Running Worker):**

  - [x] _Setup Konfigurasi Environment:_ Daftarkan variabel `REDIS_URL` (koneksi TCP ioredis standar) dan `UPSTASH_REDIS_REST_URL` serta `UPSTASH_REDIS_REST_TOKEN` (koneksi HTTP REST Upstash untuk Next.js serverless Vercel) pada `env.example.txt` dan `.env.local`.
  - [x] _Modul Singleton Redis (`src/lib/redis/client.ts`):_ Bangun koneksi Redis terisolasi yang adaptif. Gunakan HTTP REST client saat berjalan di Vercel Serverless Functions (menghindari kehabisan _connection pool_), dan TCP ioredis saat dijalankan oleh Background Worker di VM/Render/lokal.
  - [x] _Fungsi Cek Kesehatan Redis (`getRedisHealthStatus`):_ Buat utilitas pengecekan ping, latensi (ms), dan status aktif (_Connected / Disconnected_) untuk validasi koneksi secara real-time.

- [x] **Desain Skema & Producer Antrean Pesan (`src/lib/redis/queue.ts` & `types.ts`):**

  - [x] _Struktur Payload Antrean:_ Definisikan tipe payload terstandar: `id` (UUID), `type` (`TEST_WA`, `REVISI_BUKTI`, `APPROVAL_BUKTI`, `DEADLINE_ALERT`, `AGENDA_REMINDER`, `WBS_STATUS`), `targetPhone` (format internasional `628xxx`), `message` (teks terformat), `metadata` (userId, senderName, pilarId, dll.), `status` (`pending`, `processing`, `delivered`, `failed`), `attempts` (default 0, max 5), dan `createdAt`.
  - [x] _Manajemen Key & Data Structure Redis:_
    - `wa_queue:pending`: Redis List (`LPUSH` / `RPOP`) untuk antrean pesan yang siap dieksekusi.
    - `wa_queue:delayed`: Redis Sorted Set (`ZADD` berdasarkan unix timestamp) untuk penjadwalan pesan bertenggat waktu (Early Warning).
    - `wa_queue:dlq`: Dead Letter Queue untuk pesan yang gagal setelah 5x percobaan ulang.
    - `wa_job:{id}`: Redis Hash dengan TTL 24 jam untuk pelacakan status pekerjaan (_job tracking_) secara instan oleh UI.
  - [x] _Producer Non-Blocking (`enqueueWhatsAppNotification`):_ Fungsi Server Action / library untuk memasukkan pesan ke antrean dalam hitungan milidetik (< 20ms) tanpa memblokir alur utama pengguna.

- [x] **Background Worker & Auto-Dispatcher (`services/wa-gateway/worker.js` & Route Handler):**

  - [x] _Consumer Loop Otomatis:_ Bangun script worker otomatis yang mendengarkan `wa_queue:pending` dan langsung meneruskan pengiriman pesan ke WhatsApp Gateway (Baileys socket) tanpa intervensi peramban manusia.
  - [x] _Mekanisme Auto-Retry dengan Exponential Backoff:_ Jika WhatsApp Gateway sedang cold start (17,6 detik) atau sleep pada Render, pesan secara otomatis dijadwalkan ulang (Retry 1: 5s, Retry 2: 15s, Retry 3: 30s) sehingga pesan tidak pernah hilang dan tidak perlu fallback manual ke `wa.me`.
  - [x] _Throttling & Pacing Anti-Spam:_ Pasang jeda waktu aman (2-4 detik antar pesan) saat memproses antrean massal agar nomor bot WhatsApp aman dari deteksi spam Meta.
  - [x] _Fallback Serverless Processor (`/api/queue/process`):_ Sediakan Route Handler terproteksi (`CRON_SECRET`) yang dapat dipicu oleh Vercel Cron atau Supabase Webhook untuk menguras antrean jika worker standalone sedang idle.

- [x] **Otomasi Total Pengujian Notifikasi WhatsApp (Eliminasi Manual `wa.me`):**

  - [x] _Refactor `sendTestNotificationToSelfAction` (`src/actions/profile-actions.ts`):_
    - Hapus keharusan membuka jendela popup peramban `window.open(wa.me)`.
    - Daftarkan pengujian notifikasi sebagai job `TEST_WA` langsung ke Redis Queue.
    - Kembalikan respons instan berstatus `queued` beserta `jobId`.
  - [x] _Refactor `sendTestNotificationAction` Admin Kontak (`src/actions/kontak-actions.ts`):_
    - Alihkan pengujian nomor kontak dinas dan koordinator pilar langsung ke Redis Queue otomatis tanpa dialog manual.
  - [x] _Penyempurnaan UI Pengguna (`user-profile-client.tsx` & `KontakManagerClient.tsx`):_
    - Ganti tombol/badge "Kirim Mandiri (wa.me)" dengan visual status stepper cerdas: `Mengantre di Redis` ➔ `Sedang Diproses Worker` ➔ `Berhasil Terkirim ke WhatsApp`.
    - Sediakan polling status job singkat (interval 2 detik) yang mengabarkan pengguna begitu pesan mendarat di WhatsApp ponsel mereka.

- [x] **Migrasi Seluruh Notifikasi Sistem ke Antrean Redis:**

  - [x] _Notifikasi Verifikasi & Revisi Bukti Dukung (`src/actions/verifikasi-actions.ts`):_
    - Saat verifikator menyetujui atau meminta perbaikan berkas, panggil `enqueueWhatsAppNotification` di latar belakang. Waktu tunggu submit verifikasi di browser berkurang drastis dari 3-10 detik menjadi < 150 ms.
  - [x] _Notifikasi Early Warning Deadline (`src/actions/deadline-actions.ts`):_
    - Jadwalkan pengingat batas waktu H-30, H-14, H-7, H-3, H-1 ke dalam Redis Sorted Set (`wa_queue:delayed`) untuk dieksekusi otomatis tepat pada tanggal dan jam kerja yang ditentukan.
  - [x] _Notifikasi Undangan Rapat & Notulen (`src/actions/agenda-actions.ts` & `notulen-actions.ts`):_
    - Integrasikan pengiriman tautan resume dan notula rapat ke antrean Redis tanpa membebani browser sekretaris rapat.
  - [x] _Notifikasi Laporan Whistleblowing System (`src/actions/wbs-actions.ts`):_
    - Teruskan pembaruan status laporan anonim ke nomor kontak pelapor melalui Redis Queue terenkripsi.

- [x] **Dasbor Pemantauan Antrean & Status Redis di Menu Eksisting (`/rebo/admin/kontak`):**

  - [x] _Penguatan Menu Kontak Eksisting:_ Tidak menambah menu baru. Tambahkan tab/kartu pemantauan antrean "Antrean & Worker Redis" langsung di dalam halaman `/rebo/admin/kontak`.
  - [x] _Metrik Real-Time Redis:_ Tampilkan widget status koneksi Redis (🟢 Connected / 🔴 Disconnected, Latensi Ping ms, Memori Terpakai).
  - [x] _Statistik Antrean:_ Tampilkan hitungan dinamis pesan `Menunggu (Pending)`, `Diproses (Processing)`, `Terkirim (Completed)`, dan `Gagal (DLQ)`.
  - [x] _Tabel Riwayat & Detail Job:_ Sediakan tabel pemantau 15 aktivitas antrean terakhir dengan filter tipe pesan dan status kirim.
  - [x] _Tindakan Perbaikan 1-Klik:_ Tombol "Kirim Ulang Antrean Gagal" (_Retry DLQ_) dan "Bersihkan Antrean Kedaluwarsa" (_Purge Completed_).

- [x] **Pemanfaatan Ekstra Redis untuk Peningkatan Performa Aplikasi REBO:**
  - [x] _Cache Agregasi Skor 6 Pilar & Monitoring:_ Simpan kalkulasi skor total LKE, progres per pilar, dan status WBK ke dalam Redis Cache (TTL 5-10 menit) dengan mekanisme _smart invalidation_ saat ada aksi verifikasi baru, memangkas 80% beban kueri ke Supabase.
  - [x] _Sliding-Window Rate Limiting:_ Batasi pengiriman formulir dan uji coba WA (maksimal 5 kali per menit per user) menggunakan Redis atomic increment untuk mencegah serangan DoS atau penyalahgunaan kuota WhatsApp.

### 9. Temuan Pengujian Terbaru & Rencana Perbaikan (Regression & System Audit)

_Catatan: Seluruh item di bawah ini merupakan temuan langsung dari pengujian build, lint, probe endpoint/route, dan integrasi layanan (tanpa menambah menu baru)._

- [x] **Perbaikan Middleware Otorisasi API Cron & Queue (`src/middleware.ts`):**
  - [x] _Temuan Pengujian:_ Request ke `/api/cron/keep-alive`, `/api/cron/wa-reminders`, dan `/api/queue/process` mengembalikan `401 Unauthorized` dari Clerk middleware karena `isPublicApiRoute` hanya mengecualikan `/api/webhooks(.*)`. Akibatnya Vercel Cron, GitHub Actions, dan webhook eksternal tidak dapat memicu cron/queue meski membawa `CRON_SECRET`.
  - [x] _Rencana Perbaikan:_ Tambahkan `/api/cron(.*)` dan `/api/queue/process(.*)` ke `isPublicApiRoute` di `src/middleware.ts`, karena masing-masing route handler sudah memvalidasi `CRON_SECRET` secara mandiri.
- [x] **Penghapusan Celah Auth Bypass Header di Middleware (`src/middleware.ts`):**
  - [x] _Temuan Pengujian:_ Terdapat header bypass hardcoded (`x-screenshot-key: local-docs-capture`) pada proteksi rute `/rebo(.*)` yang dapat melewati login Clerk jika dikirim ke server production.
  - [x] _Rencana Perbaikan:_ Hapus bypass tersebut atau batasi ketat hanya aktif ketika `NODE_ENV === 'development'` dan menggunakan secret environment khusus lokal.
- [ ] **Pemulihan & Stabilisasi WhatsApp Gateway Render (`https://rebo-wa-gateway.onrender.com`):**
  - [x] _Temuan Pengujian:_ Pengujian live terbaru (`node scripts/keep_alive.js` pada 2026-11-27) menunjukkan `https://rebo-wa-gateway.onrender.com/health` sudah **AKTIF** dan mengembalikan `{"status":"ok","connected":false}` dalam `23040ms`. Implementasi `supabase-auth.js` dan tabel `public.wa_auth_session` kini sudah diterapkan dan terverifikasi di Supabase (`exists: true`).
  - [ ] _Rencana Perbaikan (Langkah Operasional):_ Lakukan push branch `main` ke Render, set environment variable `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` pada dashboard Render, lalu lakukan scan QR WhatsApp di endpoint `/qr` agar status berubah menjadi `connected: true`.
- [ ] **Konfigurasi Environment Produksi Redis, Service Role & Cron Secret (`.env.local` & Vercel):**
  - [ ] _Temuan Pengujian:_ `REDIS_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`, dan `CRON_SECRET` masih kosong di `.env.local`, sehingga `getRedisHealthStatus()` jatuh ke mode `in-memory (mock)` yang tidak persisten di serverless Vercel dan tidak terhubung ke worker standalone.
  - [ ] _Rencana Perbaikan:_ Isi kredensial Upstash Redis / Redis TCP, `SUPABASE_SERVICE_ROLE_KEY`, dan `CRON_SECRET` pada environment lokal & Vercel agar antrean Redis, cache skor, dan cron berjalan nyata.
- [ ] **Pembaruan Data Nomor WhatsApp Nyata di Tabel `kontak_pilar`:**
  - [ ] _Temuan Pengujian:_ Pengujian `scripts/test_contacts.ts` berhasil membaca 8 kontak dari Supabase, tetapi seluruh nomor (`082190010000` s.d. `082190010008`) masih berupa nomor dummy.
  - [ ] _Rencana Perbaikan:_ Ganti seluruh nomor dummy pada menu `/rebo/admin/kontak` dengan nomor WhatsApp aktif PIC masing-masing pilar dan Tim Verifikator BPS Sitaro.
- [x] **Optimasi Performa SSR Halaman Berat (`> 2,5 detik`):**
  - [x] _Temuan Pengujian:_ Pengukuran respon halaman di `next start` menunjukkan latensi tinggi pada `/rebo/overview` (`~6,8 detik`), `/rebo/monitoring` (`~4,6 detik`), `/rebo/leaderboard` (`~4,2 detik`), `/rebo/command-center` (`~3,3 detik`), `/rebo/formRB/pemenuhan` (`~3,1 detik`), `/rebo/presentation` (`~2,7 detik`), dan `/rebo/kanban` (`~2,6 detik`).
  - [x] _Rencana Perbaikan:_ Aktifkan Redis Cache yang sudah tersedia untuk agregasi skor/leaderboard, paralelkan query Supabase dengan `Promise.all`, dan tambahkan `loading.tsx` / React `Suspense` streaming agar TTFB turun di bawah 1 detik.
- [x] **Penambahan `export const dynamic = 'force-dynamic'` pada `/rebo/overview/page.tsx`:**
  - [x] _Temuan Pengujian:_ `pnpm build` masih memunculkan error fallback `Dynamic server usage: Route /rebo/overview couldn't be rendered statically because it used cookies`.
  - [x] _Rencana Perbaikan:_ Tambahkan `export const dynamic = 'force-dynamic'` di `src/app/rebo/overview/page.tsx` agar build bersih tanpa fallback warning.
- [x] **Pembersihan Duplikasi Item Menu Sidebar (`src/constants/data.ts`):**
  - [x] _Temuan Pengujian:_ Menu `Kepatuhan LHKPN/ASN`, `Disiplin & Kode Etik`, dan `Pengendalian Gratifikasi (UPG)` muncul ganda di sidebar: di dalam grup `Integritas & Kepatuhan` dan diulang kembali di grup `Admin`.
  - [x] _Rencana Perbaikan:_ Hapus duplikasi 3 item kepatuhan tersebut dari grup `Admin` sehingga cukup tampil di grup `Integritas & Kepatuhan`.
- [x] **Pembersihan Seluruh ESLint Warnings (`pnpm lint:strict`):**
  - [x] _Temuan Pengujian:_ `pnpm lint` mencatat banyak warning (`@typescript-eslint/no-unused-vars`, `no-console`, `react-hooks/exhaustive-deps`) di berbagai file seperti `src/actions/*-actions.ts` (`sendWhatsAppMessage` unused), `GdriveGeneratorClient.tsx`, `KontakManagerClient.tsx`, `accessibility-widget.tsx`, `zi-roadmap-timeline.tsx`, dan `src/app/api/*`.
  - [x] _Rencana Perbaikan:_ Bersihkan import/variabel tak terpakai, perbaiki dependency `useEffect`, dan ganti `console.log` sisa debugging agar `pnpm lint:strict` (`--max-warnings=0`) lulus 100%.
- [x] **Persistensi Database Nyata untuk Menu dengan Store In-Memory (`src/actions/*-actions.ts`):**
  - [x] _Temuan Pengujian:_ Audit kode server actions menemukan beberapa menu eksisting masih menggunakan array/store in-memory dan data mock (`let ... = [...]` / `DEFAULT_MOCK_*` / `MOCK_*`), yaitu pada `budget-actions.ts` (`/rebo/budget`), `disiplin-actions.ts` (`/rebo/compliance/disiplin`), `lhkpn-actions.ts` (`/rebo/compliance/lhkpn`), `fasilitas-actions.ts` (`/rebo/fasilitas-difabel`), dan `backup-actions.ts` (`/rebo/admin/backup`), serta fallback mock di `leaderboard-actions.ts` & `badge-actions.ts`. Di lingkungan serverless Vercel, perubahan data pada store in-memory akan hilang setiap cold start.
  - [x] _Rencana Perbaikan:_ Hubungkan seluruh operasi baca/tulis pada menu-menu eksisting tersebut ke tabel Supabase persisten agar perubahan data pengguna tersimpan permanen. _(Catatan: `supabase/migrations/20261129000000_persist_in_memory_modules.sql` telah dibuat dan perlu dijalankan melalui Supabase SQL Editor atau IPv4 Session Pooler URL karena koneksi langsung IPv6 port 5432 tidak terjangkau dari jaringan lokal ini.)_
- [x] **Penyesuaian Default Server URL Ekstensi Chrome (`extensions/rebo-sync-assistant/popup/popup.js`):**
  - [x] _Temuan Pengujian:_ Variabel `DEFAULT_SERVER_URL` di ekstensi masih hardcoded ke `http://localhost:3000`, sehingga operator yang memasang ekstensi di luar lingkungan dev lokal harus mengubahnya manual.
  - [x] _Rencana Perbaikan:_ Ubah default URL mengarah ke domain produksi REBO (misal `https://rebo.sitarokab.bps.go.id`) dan sediakan opsi switch cepat Produksi/Lokal pada popup ekstensi.
- [x] **Penyelarasan Format Kode dengan Prettier (`pnpm format:check`):**
  - [x] _Temuan Pengujian:_ Pemeriksaan `npx prettier --check "src/**/*.{ts,tsx}"` mendeteksi ketidaksesuaian formatting pada **98 file** di direktori `src/`.
  - [x] _Rencana Perbaikan:_ Jalankan `pnpm format` untuk menyeragamkan format kode di seluruh repositori agar pre-commit hook dan diff tetap bersih.
- [x] **Ubah Bagian "Arahan Pimpinan" di Beranda Overview Menjadi Floating (`PengumumanBanner`):**
  - [x] _Masukan UI/UX:_ Banner "Arahan Pimpinan" (`src/components/rebo/pengumuman-banner.tsx`) pada halaman `/rebo/overview` saat ini memakan ruang vertikal di bagian atas konten beranda.
  - [x] _Rencana Perbaikan:_ Jadikan komponen Arahan Pimpinan tampil secara _floating_ (misalnya floating widget/toast-card di pojok layar atau tombol pemicu mengambang dengan badge notifikasi yang bisa di-expand/collapse atau ditutup) agar tata letak Beranda Overview tetap ringkas dan tidak memakan tempat.

### 10. Penyederhanaan Beranda Overview Minimalis & Fokus Aksi (`/rebo/overview`)

_Catatan: Checkpoint sebelum perubahan disimpan di git tag `checkpoint-before-minimalist-overview` & branch `checkpoint/overview-full` (commit `7f135bb`). **Status: Dikembalikan (reverted) ke tampilan penuh dari `checkpoint-before-minimalist-overview`.**_

- [x] **Buat Checkpoint Git Sebelum Perubahan (`checkpoint-before-minimalist-overview`):**
  - [x] Simpan tag dan branch cadangan agar tampilan lama dan baru dapat dibandingkan atau dikembalikan kapan saja.
- [x] **Ringkas Hero Header & Fokus CTA Utama:**
  - [x] Hapus kotak penjelasan panjang dan 4 kartu metrik statis di dalam hero; ganti dengan header ringkas berisi sapaan, bulan/tahun aktif, tautan Mode TV, dan 2 tombol aksi utama (_Input Bukti Dukung_ & _Monitoring Nilai_).
- [x] **Sederhanakan Kartu Status Tahapan ZI:**
  - [x] Ganti grid 5-tahap + sub-kartu bertumpuk menjadi 1 kartu ringkas _"Fokus Sekarang"_ yang langsung menampilkan tahap aktif, persentase siklus, sasaran kerja, dan 1 tombol aksi.
- [x] **Hapus Duplikasi Kartu Statis & Rampingkan Aksi Cepat:**
  - [x] Hapus 6 kartu _"Fitur Terbaru REBO"_ (yang menduplikasi sidebar) dan 4 kartu statis _"Alur Kerja Menuju Predikat WBK & WBBM"_ (sudah tersedia di `/rebo/informasi`), sisakan 4 kartu Aksi Cepat inti + widget data riil (`LeaderboardSummaryWidget` & `PaperlessSummaryWidget`) serta `PengumumanBanner` floating.

### 11. Rencana Perbaikan Bagian yang Kurang (Backlog Stabilitas & Operasional Lanjutan)

- [x] **Eksekusi Migrasi Tabel Modul Persisten ke Supabase Live (`20261129000000_persist_in_memory_modules.sql`):**
  - [x] Jalankan `node scripts/apply_v2_migration.js` (terverifikasi sukses pada 2026-12-03): seluruh 7 tabel (`rebo_budget_items`, `rebo_disiplin_summary`, `rebo_disiplin_pembinaan`, `rebo_lhkpn_records`, `rebo_fasilitas_difabel`, `rebo_backup_history`, `rebo_backup_config`) beserta `wa_auth_session` kini aktif di database Supabase live.
- [ ] **Aktivasi Penuh WA Gateway Render, Redis Produksi & Kontak Nyata:**
  - [ ] Push branch `main` ke remote, pasang `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` pada dashboard Render agar `authStore` beralih dari `"file"` ke `"supabase"`, lalu scan QR di `/qr`.
  - [ ] Lengkapi `REDIS_URL` / `UPSTASH_REDIS_REST_*`, `SUPABASE_SERVICE_ROLE_KEY`, dan `CRON_SECRET` di `.env.local` & Vercel, serta perbarui nomor WhatsApp aktif PIC pada `/rebo/admin/kontak`.
- [ ] **Pembaruan Tangkapan Layar Dokumentasi Beranda Minimalis:**
  - [ ] Perbarui `public/Homepage_rebo.png` dan `public/docs/01_overview_dashboard.png` agar mencerminkan tampilan `/rebo/overview` yang minimalis beserta floating widget `PengumumanBanner`.
- [x] **Penambahan Automated Smoke & Unit Tests (`package.json`):**
  - [x] Tambahkan skrip `test` untuk menguji normalisasi nomor WA, validasi URL GDrive, NaN guard, keamanan middleware, deduplikasi sidebar, konfigurasi ekstensi, dan keberadaan migrasi SQL via `node --test tests/*.test.mjs`.
- [x] **Guard Sesi pada Server Actions Pembacaan Sensitif (`audit-actions.ts` & `export-actions.ts`):**
  - [x] Standarisasi `requireRole(['admin', 'tpi'])` pada `getAuditLogsAction` dan `requireAuthUser()` pada `getLkeExportData` agar akses data audit dan ekspor LKE terlindungi penuh melalui `server-guard.ts`.

### 12. Hasil Cek & Audit Terbaru (Rencana Perbaikan Lanjutan)

_Hasil pemeriksaan otomatis terbaru: `pnpm test` (9/9 lulus), `pnpm lint:strict` (0 errors, 0 warnings), `npx prettier --check "src/**/*.{ts,tsx}"` (lulus), `npx tsc --noEmit` (lulus), dan `node scripts/keep_alive.js` (Supabase `2922ms`, WA Gateway Render `17881ms`)._

- [ ] **Peralihan `authStore` WA Gateway Render ke Supabase & Pairing QR:**
  - [ ] Hasil uji `keep_alive.js` masih menunjukkan `{"status":"ok","connected":false,"connecting":true,"authStore":"file"}`. Pasang `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` pada dashboard Render dan scan QR di `/qr` agar sesi persisten dan `connected: true`.
- [ ] **Pengisian Kredensial Redis, Service Role & Cron Secret Produksi:**
  - [ ] Lengkapi `REDIS_URL` / `UPSTASH_REDIS_REST_*`, `SUPABASE_SERVICE_ROLE_KEY`, dan `CRON_SECRET` di `.env.local` dan Vercel agar antrean Redis, cache skor SSR, dan cron endpoint berjalan penuh di luar mode fallback *in-memory*.
- [ ] **Penggantian Nomor Dummy pada `kontak_pilar`:**
  - [ ] Perbarui seluruh nomor WhatsApp dummy pada menu `/rebo/admin/kontak` dengan nomor aktif PIC pilar dan Tim Verifikator BPS Sitaro.
- [ ] **Pengambilan Ulang Screenshot Dokumentasi Beranda Minimalis:**
  - [ ] Jalankan `pnpm start` lalu `node scripts/capture_all_docs_screenshots.js --interactive` (login Clerk 1x) untuk memperbarui `public/Homepage_rebo.png` dan `public/docs/01_overview_dashboard.png`.
- [x] **Perluasan Test Integrasi API & Validasi Zod (`tests/api-and-validation.test.mjs`):**
  - [x] Menambahkan test integrasi/struktural untuk otorisasi `CRON_SECRET` fail-closed pada `/api/cron/*` & `/api/queue/process` (`src/lib/auth/cron-auth.ts`) serta validasi skema `zod` untuk `verifikasi-actions.ts` dan `bukti-actions.ts`.
- [x] **Hardening Fail-Closed `CRON_SECRET` di Production (`src/lib/auth/cron-auth.ts`):**
  - [x] Memastikan endpoint `/api/cron/keep-alive`, `/api/cron/wa-reminders`, dan `/api/queue/process` menolak request (`401`) apabila `CRON_SECRET` belum diset pada lingkungan `production`.
