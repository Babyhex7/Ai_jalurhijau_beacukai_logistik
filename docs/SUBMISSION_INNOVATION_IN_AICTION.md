# Draft Submisi PDF — Innovation in AIction (AIClub.id × Telkom AI Connect × Netra Runtime)

> **Batas submisi:** Kamis, 3 Desember 2026 · 23:59 WIB
> **Format:** Export dokumen ini ke PDF (1–2 halaman bersih) untuk pendaftaran di `https://aiclub.id/event/innovation-in-aiction`.

---

## 1. Judul Proyek & Masalah yang Diselesaikan

**JalurHijau — AI-Powered Pre-Submission Document Audit untuk Importir & PPJK Indonesia**
*Periksa Sebelum Dikirim. Cegah Sebelum Terlambat.*

Sebelum mengajukan Pemberitahuan Impor Barang (PIB / BC 2.0) ke CEISA, staf PPJK dan tim ekspor-impor harus mencocokkan empat dokumen utama yang diterbitkan oleh empat pihak berbeda: **Commercial Invoice** (supplier), **Packing List** (supplier), **Bill of Lading** (pelayaran/forwarder), dan **Draft PIB** (internal PPJK).

Saat ini proses tersebut masih dilakukan secara manual dengan membuka 4 file PDF berdampingan dan mengecek angka satu per satu. Kesalahan kecil yang sering terlewat — seperti selisih berat kotor pada B/L, salah ketik sub-pos HS Code di Draft PIB, atau perbedaan jumlah karton — baru ketahuan setelah pengajuan, memicu revisi dokumen, pemeriksaan fisik, biaya demurrage/storage pelabuhan, dan potensi eksposur administratif.

## 2. Target Pengguna & Bukti Kebutuhan

- **Pengguna utama:** Staf dokumentasi PPJK, staf ekspor-impor (importir), dan supervisor operasional PPJK/freight forwarder di Indonesia.
- **Bukti kebutuhan:** Dalam praktik kepabeanan impor Indonesia, ketidakkonsistenan antara dokumen pelengkap pabean (Invoice, Packing List, B/L) dan data pemberitahuan (PIB) merupakan penyebab paling umum terjadinya nota permintaan revisi, keterlambatan pengeluaran barang di pelabuhan (Tanjung Priok, Tanjung Perak, dll.), serta biaya demurrage harian yang bisa mencapai jutaan rupiah per kontainer. JalurHijau menyelesaikan titik rawan tersebut *sebelum* dokumen diajukan — sebagai alat bantu verifikasi (decision-support), bukan pengganti CEISA maupun penentu jalur kepabeanan.

## 3. Pendekatan AI, Pembeda, dan Nilai yang Diharapkan

JalurHijau memisahkan **pemahaman dokumen (AI)** dari **logika audit angka (deterministik)**:

1. **AI Document Extraction (Multi-Provider):** Mengekstrak 7 bidang kritis (Nomor B/L, Importir/Consignee, HS Code, Gross Weight, Net Weight, Total Packages, Declared Value + Currency & Incoterm) beserta nilai mentah, nomor halaman, dan tingkat kepercayaan. Field yang kosong atau berkepercayaan rendah tidak pernah dikarang — sistem menandainya **Needs Manual Review**.
2. **Deterministic Reconciliation Engine:** Semua perbandingan angka (toleransi berat ±0,5%, jumlah kemasan, digit HS Code, kesesuaian mata uang & Incoterm) berjalan di kode TypeScript deterministik — menghilangkan risiko halusinasi matematika LLM dan memisahkan perbedaan format ringan (`PT. MAJU JAYA` vs `PT MAJU JAYA` → **MINOR**) dari kesalahan substantif (**CRITICAL**).
3. **Rupiah at Risk & Letter of Correction:** Menerjemahkan temuan kritis menjadi estimasi eksposur finansial indikatif yang transparan rumusnya, lalu menghasilkan draf surat permintaan koreksi (EN/ID) yang siap disalin, diunduh, atau dicetak.
4. **Private Inference Readiness (Netra Runtime):** Abstraksi `DocumentExtractionProvider` memisahkan AI dari bisnis inti, mendukung Cloud AI (Gemini native PDF) maupun **Netra Runtime** (OpenAI-compatible endpoint) agar dokumen komersial sensitif dapat diproses di infrastruktur privat di masa depan.

## 4. Tahap Saat Ini & Format Demo (5 Menit)

- **Tahap:** Functional MVP — aplikasi web fullstack siap pakai (Next.js App Router, TypeScript, Tailwind CSS, Zod, Vitest) dengan 4 dokumen PDF sintetis realistis dan pipeline ekstraksi-rekonsiliasi end-to-end.
- **Alur Live Demo 5 Menit:**
  1. `00:00–00:40` — Masalah nyata verifikasi manual 4 dokumen pra-PIB.
  2. `00:40–01:10` — Klik **Load Demo Shipment** (memuat 4 PDF sintetis nyata: Invoice, Packing List, B/L, Draft PIB).
  3. `01:10–02:00` — Klik **Analyze Documents** — menampilkan streaming tahapan ekstraksi dan rekonsiliasi secara langsung.
  4. `02:00–03:20` — **Reconciliation Matrix**: menyoroti 3 temuan CRITICAL (Gross Weight B/L +2,4%, HS Code PIB, Jumlah Kemasan PIB) dan 1 temuan MINOR (tanda titik `PT.`), membuka panel bukti + pratinjau PDF di halaman sumber.
  5. `03:20–04:10` — **Rupiah at Risk**: membuka transparansi rumus estimasi eksposur indikatif.
  6. `04:10–05:00` — **Generate Correction Letter** ke pelayaran (EN/ID), salin/unduh, dan tutup dengan kesiapan integrasi **Netra Runtime** untuk privasi dokumen perusahaan.

## 5. Deskripsi Singkat (untuk Form Pendaftaran, ~140 kata)

JalurHijau adalah platform audit dokumen pra-pengajuan berbasis AI untuk membantu importir dan tim PPJK Indonesia memverifikasi konsistensi empat dokumen impor utama—Commercial Invoice, Packing List, Bill of Lading, dan Draft PIB—sebelum diajukan ke CEISA. Alih-alih membiarkan LLM menghitung angka, JalurHijau memisahkan AI untuk ekstraksi terstruktur dari mesin rekonsiliasi deterministik yang memeriksa toleransi berat, jumlah kemasan, HS Code, dan basis nilai (mata uang & Incoterm) secara akurat dan dapat diaudit. Setiap temuan kritis dilengkapi bukti halaman PDF, estimasi eksposur finansial indikatif (*Rupiah at Risk*) dengan asumsi transparan, serta generator draf surat koreksi untuk supplier atau pelayaran. Arsitektur provider-agnostik JalurHijau siap berjalan di Cloud AI maupun private inference seperti Netra Runtime untuk menjaga kerahasiaan dokumen dagang.
