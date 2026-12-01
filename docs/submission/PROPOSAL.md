<!--
PETUNJUK PENYUSUN — hapus blok ini sebelum export ke PDF.

1. Ganti semua [ISI: ...] dengan fakta asli. Kalau datanya belum ada, hapus kalimatnya. Jangan dikarang.
2. Target 6–8 halaman A4. Gambar ada di folder img/ di samping file ini.
3. Gambar 03 dan 05 masih memakai parser cadangan (tertulis "Parser deterministik").
   Ambil ulang setelah Netra jalan, supaya tertulis model AI dan nilai keyakinannya.
4. Angka CEISA (40.000 pengguna, 350.000 dokumen/hari) berasal dari 2023. Tetap tulis tahunnya.
5. Prompt untuk Claude web:
   "Ubah proposal ini jadi dokumen PDF A4 yang rapi, 6–8 halaman, untuk juri lomba AI.
    Jangan ubah fakta, angka, sumber, atau klaim. Warna hijau tua #0B3327 dan hijau #10A86B.
    Halaman 1 cover dengan judul, tagline, dan nama tim. Pasang gambar sesuai posisinya,
    ubah diagram mermaid jadi gambar alur, dan jadikan Ringkasan Eksekutif kotak sorotan."
-->

# JalurHijau

### Audit dokumen impor berbasis AI sebelum PIB diajukan ke CEISA

*Periksa sebelum dikirim. Cegah sebelum terlambat.*

| | |
|---|---|
| **Nama tim** | JalurHijau |
| **Anggota** | Bagas Adhi Nugraha · Fatra Alkhawarizmi |
| **Kontak** | [ISI: email / WhatsApp] |
| **Tahap** | MVP fungsional, bisa didemokan langsung |
| **Format demo** | Live demo aplikasi web, 5 menit |

![Halaman utama JalurHijau](img/01-landing.png)

---

## Ringkasan eksekutif

> **Masalah.** Sebelum mengajukan PIB, staf PPJK mencocokkan Commercial Invoice, Packing List, Bill of Lading, dan Draft PIB secara manual. Selisih berat, salah digit HS Code, atau beda jumlah karton sering baru ketahuan setelah pengajuan. Akibatnya dokumen direvisi, barang tertahan, dan biaya pelabuhan bertambah.
>
> **Solusi.** JalurHijau membaca keempat PDF dengan AI, lalu memeriksa silang tujuh data kunci memakai aturan deterministik. Setiap temuan dilengkapi bukti halaman, estimasi kerugian, dan draf surat koreksi untuk pihak yang harus memperbaiki dokumennya.
>
> **Pembeda.** *AI membaca, kode memutuskan.* AI tidak pernah menentukan angka mana yang benar, sehingga hasilnya bisa diaudit dan tidak bisa "berhalusinasi". Data dagang yang sensitif bisa diproses di Netra Runtime yang di-host di Indonesia.
>
> **Status.** Aplikasi web berjalan end-to-end dengan tiga skenario demo. Langkah berikutnya adalah pilot dengan PPJK memakai dokumen nyata.

---

## 1. Masalah yang diselesaikan

### 1.1 Empat dokumen, tiga pihak, satu orang yang mengecek

Sebelum mengajukan Pemberitahuan Impor Barang (PIB/BC 2.0), staf PPJK harus memastikan empat dokumen saling cocok:

| Dokumen | Diterbitkan oleh | Data yang harus sama |
|---|---|---|
| Commercial Invoice | Supplier luar negeri | Importir, HS Code, berat, jumlah kemasan, nilai |
| Packing List | Supplier luar negeri | Importir, HS Code, berat kotor dan bersih, kemasan |
| Bill of Lading (B/L) | Pelayaran / forwarder | Nomor B/L, consignee, berat kotor, kemasan |
| Draft PIB | PPJK sendiri | Semua data di atas |

Setiap supplier memakai format dokumen sendiri. Staf membuka empat PDF berdampingan, lalu mencocokkan angkanya satu per satu, sering di bawah tekanan waktu.

### 1.2 Kesalahan kecil, dampak besar

Contoh kesalahan yang mudah lolos:

- berat kotor di B/L **12.800 kg**, padahal di Packing List **12.500 kg** (+2,4%);
- HS Code di Draft PIB **8471.30.90**, padahal di Invoice **8471.30.10**;
- jumlah kemasan di PIB **480 karton**, padahal yang dikirim **500**.

Penelitian tentang PPJK mendukung pola ini:

- Studi pada sebuah PPJK menyebut masalah yang sering timbul adalah *"ketidaksesuaian antara barang yang diperiksa oleh Bea Cukai dengan informasi yang tercantum dalam dokumen impor, seperti Bill of Lading, Invoice, dan Packing List"*, berupa perbedaan jumlah barang, HS Code, atau nilai barang. Studi yang sama mencatat tekanan tenggat waktu membuat staf terburu-buru sehingga kesalahan meningkat.¹
- Studi lain pada PT Kay Ocean Indonesia (Semarang) mencatat dokumen PIB yang ditolak pada 3 dari 5 bulan pengamatan (Juli–November 2024), dan menyebut ketidaksesuaian data bisa berujung keterlambatan dan denda administratif.²

### 1.3 Mengapa sekarang penting

| Fakta | Artinya bagi pengguna |
|---|---|
| Nilai impor Indonesia 2025 mencapai **US$241,86 miliar**, naik 2,83%.³ | Volume dokumen yang harus dicek terus bertambah. |
| Rata-rata *dwelling time* 2025 adalah **3,02 hari**, dan pemerintah menargetkan **2,85 hari** pada 2026.⁴ | Ruang untuk keterlambatan akibat revisi dokumen makin kecil. |
| Penelitian di Tanjung Priok menunjukkan tahap ***pre-clearance*** adalah penyumbang terbesar *dwelling time*.⁵ | Masalah terbesar justru ada sebelum barang diperiksa, yaitu di tahap dokumen. |
| Sejak akhir 2025, Bea Cukai melakukan **pemeriksaan fisik acak di jalur hijau**.⁶ | Dokumen yang tidak konsisten makin berisiko ketahuan saat pemeriksaan. |
| Sanksi salah memberitahukan nilai pabean bisa mencapai **100%–1.000%** dari kekurangan bea masuk (PP 39/2019).⁷ | Kesalahan pada nilai dan data PIB berdampak finansial langsung. |

### 1.4 Suara pengguna

> [ISI: 1–2 kutipan wawancara paling kuat, lengkap dengan peran dan jenis perusahaan narasumber. Contoh format: "…" — Staf dokumen, PPJK di Jakarta Utara]

---

## 2. Target pengguna dan bukti kebutuhan

### 2.1 Siapa yang memakai

| Persona | Pekerjaan sehari-hari | Masalah utama | Yang dibutuhkan |
|---|---|---|---|
| **Staf dokumen PPJK** | Menyiapkan PIB dari dokumen klien | Mencocokkan angka manual, rawan terlewat | Daftar ketidakcocokan yang jelas dan cepat |
| **Staf ekspor-impor di perusahaan importir** | Mengurus dokumen sendiri atau memeriksa kiriman PPJK | Tidak tahu dokumen sudah aman atau belum | Status "siap" atau "perlu tindakan" |
| **Supervisor PPJK** | Mengawasi banyak shipment sekaligus | Tidak punya gambaran risiko per shipment | Ringkasan temuan dan estimasi kerugian |

### 2.2 Validasi dengan calon pengguna

[ISI: wawancara 3–5 orang. Tulis jumlah narasumber, peran, dan lokasi.]

| Pertanyaan | Temuan |
|---|---|
| Berapa lama cek dokumen untuk satu shipment? | [ISI] |
| Berapa shipment yang diurus per hari atau minggu? | [ISI] |
| Seberapa sering terjadi revisi karena dokumen tidak cocok? | [ISI] |
| Kesalahan apa yang paling sering terjadi? | [ISI] |
| Berapa biaya atau waktu yang hilang tiap kali revisi? | [ISI] |
| Mau mencoba JalurHijau? Fitur apa yang paling penting? | [ISI] |

**Kesimpulan validasi:** [ISI: 2–3 kalimat. Contoh: "4 dari 5 narasumber pernah mengalami revisi karena selisih berat B/L dalam 3 bulan terakhir."]

---

## 3. Solusi: dari empat PDF ke tindakan dalam beberapa menit

```mermaid
flowchart LR
    A[Upload 4 PDF] --> B[AI membaca dokumen<br/>dan mengambil 7 data kunci]
    B --> C[Validasi skema<br/>+ normalisasi]
    C --> D[Mesin audit deterministik<br/>membandingkan antar dokumen]
    D --> E[Temuan + bukti halaman<br/>+ estimasi kerugian]
    E --> F[Draf surat koreksi<br/>ke pihak yang salah]
    F --> G[Staf memutuskan<br/>dan mengajukan ke CEISA]
```

### Langkah 1 — Upload empat dokumen

Staf mengunggah empat PDF ke slot masing-masing. Sistem menolak file yang bukan PDF atau terlalu besar.

![Ruang kerja upload empat dokumen](img/02-upload.png)

### Langkah 2 — Hasil audit dalam satu layar

Sistem membandingkan **7 data kunci** di keempat dokumen:

1. Nomor B/L
2. Nama importir / consignee
3. HS Code
4. Berat kotor
5. Berat bersih
6. Jumlah kemasan
7. Nilai transaksi, beserta mata uang dan Incoterm

Setiap baris diberi status:

| Status | Arti | Contoh dari demo |
|---|---|---|
| 🔴 **Kritis** | Isinya berbeda, harus dikoreksi | Berat B/L +2,4%, di atas toleransi ±0,5% |
| 🟡 **Minor** | Hanya beda penulisan | `PT. MAJU JAYA` vs `PT MAJU JAYA` |
| 🟠 **Perlu tinjauan** | Data kurang atau tidak bisa dibandingkan | Invoice memakai FOB, PIB memakai CIF |
| 🟢 **Cocok** | Sama di semua dokumen | Nomor B/L |

Membedakan Kritis dan Minor itu penting. Alat yang menganggap semua perbedaan sebagai kesalahan akan cepat diabaikan penggunanya.

![Hasil audit: 3 temuan kritis dan 1 minor](img/03-hasil-audit.png)

### Langkah 3 — Bukti halaman untuk setiap angka

Klik salah satu baris untuk melihat:

- nilai asli persis seperti tertulis di dokumen;
- nilai setelah dinormalisasi (misalnya `8471.30.10` → `84713010`);
- nomor halaman sumbernya;
- tingkat keyakinan AI;
- pratinjau halaman PDF.

Staf bisa memeriksa ulang dalam beberapa detik tanpa mencari sendiri, lalu menandai temuan sebagai "Sudah dikonfirmasi" beserta catatannya.

<img src="img/05-bukti-halaman.png" alt="Panel bukti dan pratinjau halaman PDF" width="320">

### Langkah 4 — Estimasi kerugian (*Rupiah at Risk*)

Temuan kritis diterjemahkan menjadi perkiraan biaya dalam rupiah:

| Komponen | Rumus |
|---|---|
| Biaya keterlambatan | Hari koreksi terlama × tarif harian pelabuhan × jumlah kontainer |
| Biaya revisi dokumen | Biaya revisi per dokumen yang harus diterbitkan ulang |
| Eksposur administratif | Jumlah temuan kritis di Draft PIB × angka indikatif |

Semua asumsi ditampilkan dan bisa diubah langsung di layar, misalnya jumlah kontainer dan tarif per hari. Angka ini membantu supervisor memutuskan mana yang harus dikejar lebih dulu.

![Rincian estimasi kerugian](img/04-rupiah-at-risk.png)

*Estimasi indikatif dari asumsi yang ditampilkan, bukan perhitungan sanksi resmi Bea Cukai.*

### Langkah 5 — Draf surat koreksi

Satu klik menghasilkan draf surat untuk pihak yang harus memperbaiki dokumennya:

- **Supplier** untuk Invoice dan Packing List;
- **pelayaran atau forwarder** untuk B/L;
- **tim internal** untuk Draft PIB.

Surat tersedia dalam Bahasa Indonesia dan Inggris, bisa diedit, disalin, diunduh, atau dicetak. Sistem **tidak pernah mengirim email sendiri**.

![Draf surat koreksi](img/06-surat-koreksi.png)

---

## 4. Pendekatan AI, pembeda, dan nilai

### 4.1 Prinsip utama: AI membaca, kode memutuskan

| Tugas | Dikerjakan oleh | Alasan |
|---|---|---|
| Membaca PDF dengan tata letak berbeda-beda | **AI (LLM)** | Tiap supplier punya format sendiri, aturan kaku tidak cukup |
| Membandingkan angka dan menentukan status | **Kode deterministik** | Hasilnya pasti, bisa diulang, dan teruji dengan unit test |
| Memutuskan dokumen siap diajukan | **Manusia** | Tanggung jawab hukum tetap pada importir dan PPJK |

LLM unggul membaca teks yang tidak terstruktur, tetapi bisa keliru saat menghitung atau membandingkan angka. Karena itu JalurHijau memakai AI hanya untuk tugas yang memang paling cocok untuknya.

### 4.2 Pengaman yang sudah dibangun

1. **Wajib menyertakan bukti.** AI harus mengembalikan nilai asli, nomor halaman, dan tingkat keyakinan untuk setiap data.
2. **Validasi skema.** Output AI diperiksa dengan Zod. Format yang salah ditolak.
3. **Kosong tidak dianggap cocok.** Data yang tidak ditemukan ditandai "Tidak ada", bukan "Cocok".
4. **Ambang keyakinan.** Keyakinan di bawah 80% otomatis ditandai **Perlu tinjauan**.
5. **Perbandingan yang adil.** Nilai transaksi hanya dibandingkan bila mata uang dan Incoterm sama.
6. **Fallback yang jujur.** Jika layanan AI gagal, sistem memakai parser cadangan dan menandainya dengan jelas di laporan.
7. **Manusia tetap memegang kendali.** Tidak ada pengiriman otomatis, baik ke CEISA maupun ke email.

### 4.3 Privasi dokumen dengan Netra Runtime

Invoice, nilai transaksi, dan data pemasok adalah rahasia dagang. JalurHijau memakai antarmuka penyedia AI yang bisa diganti, dan mendukung **Netra Runtime**:

- inferensi yang di-host di Indonesia;
- *zero data retention* secara default;
- opsi deploy privat (on-premise atau VPC) untuk klien besar;
- API yang kompatibel dengan OpenAI, sehingga mudah diganti tanpa mengubah logika audit.⁸

[ISI: status integrasi Netra saat submit. Tulis "sudah berjalan dengan model …" hanya jika sudah dites.]

### 4.4 Posisi terhadap solusi lain

Sudah ada produk yang membantu PPJK, misalnya Fr8co, JARVIS, dan INHOST. Fokus utama mereka adalah **membuat atau mengisi dokumen PIB** lebih cepat. JalurHijau mengambil peran berbeda: **lapisan pemeriksaan silang sebelum submit**.

| | Pengisi PIB otomatis | Cek manual | **JalurHijau** |
|---|---|---|---|
| Fokus | Mengisi formulir | Mencocokkan dokumen | Menangkap ketidakcocokan antar dokumen |
| Bukti tiap angka | Hasil isian | Mata staf | Nilai asli + halaman sumber |
| Logika perbandingan | Bervariasi | Bergantung orang | Aturan deterministik yang teruji |
| Membedakan salah serius dan beda penulisan | — | Bergantung pengalaman | Kritis vs Minor |
| Tindak lanjut | — | Tulis email sendiri | Draf surat ke pihak yang salah |
| Privasi | Bervariasi | — | Opsi inferensi di Indonesia |

JalurHijau tidak bersaing dengan alat pengisi PIB. Keduanya bisa dipakai bersama: dokumen diisi dengan alat apa pun, lalu diperiksa JalurHijau sebelum diajukan.

### 4.5 Nilai yang diharapkan

| Untuk | Nilai |
|---|---|
| Staf dokumen | Waktu cek per shipment turun dari [ISI: menit hasil wawancara] menjadi beberapa menit |
| PPJK | Lebih sedikit revisi setelah pengajuan, reputasi lebih baik di mata klien |
| Importir | Lebih sedikit biaya penumpukan dan risiko sanksi |
| Ekosistem | Dokumen yang lebih bersih membantu menekan *dwelling time* di tahap *pre-clearance* |

---

## 5. Pasar dan positioning

### 5.1 Ukuran pasar

- Nilai impor Indonesia 2025: **US$241,86 miliar**.³ Setiap pengiriman impor laut membutuhkan rangkaian dokumen yang sama.
- Pada 2023, CEISA 4.0 dipakai **lebih dari 40.000 pengguna aktif** dan mengolah **setidaknya 350.000 dokumen per hari** (data DJBC 2023).⁹
- [ISI, opsional: jumlah PPJK terdaftar dari sumber resmi DJBC. Kalau tidak ada, hapus baris ini.]

### 5.2 Strategi masuk pasar

| Tahap | Segmen | Alasan |
|---|---|---|
| 1 | PPJK kecil-menengah di Tanjung Priok | Volume tinggi, belum punya sistem internal, keputusan cepat |
| 2 | Importir yang mengurus dokumen sendiri | Butuh pengaman sebelum menyerahkan ke PPJK |
| 3 | Freight forwarder dan importir besar | Butuh deploy privat dan integrasi |

**Kanal:** asosiasi logistik dan importir (misalnya ALFI dan GINSI), komunitas staf ekspor-impor, serta kerja sama dengan penyedia alat pengisi PIB.

### 5.3 Rencana model bisnis (belum diuji)

| Paket | Untuk | Skema |
|---|---|---|
| Gratis | Mencoba | [ISI] audit per bulan |
| Per shipment | PPJK kecil | Rp[ISI] per audit |
| Langganan tim | PPJK menengah | Rp[ISI] per bulan, beberapa pengguna dan riwayat audit |
| Enterprise | Importir besar | Deploy privat dengan Netra on-premise atau VPC |

Harga akan divalidasi saat pilot. Patokannya: biaya per audit harus jauh di bawah biaya satu hari keterlambatan kontainer.

---

## 6. Tahap saat ini

### 6.1 Yang sudah berjalan

| Komponen | Status |
|---|---|
| Upload dan validasi empat PDF | ✅ |
| Ekstraksi data (Gemini / Netra Runtime / parser cadangan) | ✅ [ISI: sesuaikan dengan status Netra] |
| Mesin audit deterministik untuk 7 data kunci | ✅ dengan unit test |
| Bukti halaman dan pratinjau PDF | ✅ |
| Estimasi kerugian dengan asumsi yang bisa diubah | ✅ |
| Draf surat koreksi Bahasa Indonesia dan Inggris | ✅ |
| Tiga skenario demo (konflik, beda Incoterm, bersih) | ✅ |
| Tampilan Bahasa Indonesia dan Inggris | ✅ |

**Teknologi:** Next.js, TypeScript, Tailwind CSS, Zod, Vitest, serta penyedia AI Gemini dan Netra Runtime.

### 6.2 Batasan yang kami sadari

- Dokumen demo masih sintetis. [ISI: hapus kalimat ini jika sudah dites dengan dokumen nyata yang disamarkan.]
- PDF hasil scan belum didukung penuh.
- Riwayat audit baru disimpan di browser.
- JalurHijau tidak terhubung ke CEISA, tidak menentukan klasifikasi HS resmi, dan tidak menentukan jalur pemeriksaan.

### 6.3 Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| AI salah membaca angka | Wajib bukti halaman, ambang keyakinan, dan konfirmasi manusia |
| Layanan AI lambat atau mati | Parser cadangan yang ditandai jelas |
| Kebocoran dokumen dagang | Tidak menyimpan file di server, opsi inferensi di Indonesia |
| Pengguna terlalu percaya pada alat | Status akhir selalu "siap ditinjau manual", tidak pernah "disetujui" |

---

## 7. Rencana demo (5 menit)

| Waktu | Isi | Yang ditunjukkan |
|---|---|---|
| 0:00–0:45 | Masalah | Empat PDF, tiga pihak, cek manual |
| 0:45–1:30 | Upload dan analisis | Proses berjalan langsung, mesin AI yang dipakai terlihat |
| 1:30–3:00 | Hasil audit | 3 temuan kritis, 1 minor, buka bukti halaman |
| 3:00–3:45 | Estimasi kerugian | Ubah jumlah kontainer, angka ikut berubah |
| 3:45–4:30 | Surat koreksi | Draf ke pelayaran, salin dalam satu klik |
| 4:30–5:00 | Penutup | Bukti dari pengguna dan rencana pilot |

---

## 8. Tim

| Nama | Peran | Pengalaman relevan |
|---|---|---|
| **Bagas Adhi Nugraha** | [ISI: mis. Product & full-stack engineer] | [ISI] |
| **Fatra Alkhawarizmi** | [ISI: mis. AI & riset pengguna] | [ISI] |

**Mengapa tim ini bisa mengeksekusi:** [ISI: 2–3 kalimat. Contoh: membangun MVP end-to-end dalam X minggu, punya akses ke PPJK lewat …, latar belakang di logistik atau AI.]

---

## 9. Traksi dan langkah berikutnya

### 9.1 Traksi saat ini

[ISI: jumlah wawancara, calon pengguna yang bersedia mencoba, atau dokumen nyata yang sudah dites. Kalau belum ada, tulis jujur "tahap validasi awal".]

### 9.2 Peta jalan

| Waktu | Target | Ukuran keberhasilan |
|---|---|---|
| 30 hari | Pilot dengan [ISI] PPJK memakai dokumen nyata yang disamarkan | Akurasi ekstraksi per data ≥ [ISI]% |
| 60 hari | Upload dokumen revisi lalu audit ulang; dukungan PDF hasil scan | Waktu cek per shipment turun ≥ [ISI]% |
| 90 hari | Satu surat untuk semua temuan per penerima; riwayat tim | [ISI] pengguna aktif mingguan |

---

## Deskripsi singkat (untuk form pendaftaran)

JalurHijau adalah alat audit dokumen impor berbasis AI untuk staf PPJK dan importir di Indonesia. Sebelum mengajukan PIB ke CEISA, staf harus mencocokkan Commercial Invoice, Packing List, Bill of Lading, dan Draft PIB yang diterbitkan oleh supplier, pelayaran, dan PPJK sendiri. Pengecekan ini masih manual, sehingga selisih berat, salah digit HS Code, atau beda jumlah karton sering baru ketahuan setelah pengajuan. Akibatnya dokumen direvisi, barang tertahan, dan biaya pelabuhan bertambah. Penelitian di Tanjung Priok menunjukkan tahap *pre-clearance* adalah penyumbang terbesar *dwelling time*.

JalurHijau membaca keempat PDF sekaligus. AI mengambil tujuh data kunci beserta nilai asli, nomor halaman, dan tingkat keyakinannya. Setelah itu, perbandingan dikerjakan oleh kode deterministik dengan aturan yang jelas, misalnya toleransi berat ±0,5% dan pencocokan digit HS Code. AI tidak pernah memutuskan angka mana yang benar. Hasilnya dibagi menjadi Kritis, Minor, Perlu Tinjauan, dan Cocok, sehingga beda penulisan seperti "PT." dan "PT" tidak dianggap kesalahan serius.

Setiap temuan dilengkapi bukti halaman PDF, estimasi kerugian dengan rumus yang terbuka, dan draf surat koreksi dalam Bahasa Indonesia atau Inggris untuk pihak yang harus memperbaiki dokumennya. Keputusan akhir tetap di tangan staf.

Dokumen dagang bersifat rahasia. Karena itu JalurHijau mendukung Netra Runtime, layanan inferensi yang di-host di Indonesia tanpa menyimpan data secara default, dan bisa dipasang di infrastruktur privat untuk klien besar.

Saat ini JalurHijau sudah berupa aplikasi web yang berjalan end-to-end dengan tiga skenario demo. [ISI: satu kalimat bukti dari wawancara pengguna.] Langkah berikutnya adalah pilot dengan PPJK memakai dokumen nyata untuk mengukur akurasi dan waktu yang dihemat.

---

## Sumber

1. Tugas akhir Universitas Diponegoro tentang kesalahan input data pada PPJK PT XYZ, Bab I. <https://eprints2.undip.ac.id/37977/2/BAB%20I.pdf>
2. "Analisis Proses Penerimaan Dokumen Pemberitahuan Impor Barang (PIB) untuk Akurasi Pengiriman pada PT Kay Ocean Indonesia di Semarang", tugas akhir Universitas Diponegoro, Bab I. <https://eprints2.undip.ac.id/36816/3/BAB%20I.pdf>
3. BPS, "Ekspor dan Impor Indonesia Desember 2025", 2 Februari 2026; Bisnis.com, "Impor RI Tembus US$241,86 Miliar pada 2025". <https://ekonomi.bisnis.com/read/20260202/12/1949246/impor-ri-tembus-us24186-miliar-pada-2025-mayoritas-dari-china>
4. DDTCNews, "2025, Dwelling Time Tercatat Rata-Rata 3,02 Hari", 14 Januari 2026 (mengutip APBN Kita, Januari 2026); target 2026: <https://news.ddtc.co.id/berita/nasional/1817834/dwelling-time-ditarget-susut-jadi-285-hari-tahun-ini>. <https://news.ddtc.co.id/berita/nasional/1816572/2025-dwelling-time-tercatat-rata-rata-302-hari>
5. Studi *dwelling time* Pelabuhan Tanjung Priok, Atlantis Press. <https://atlantis-press.com/article/126007257.pdf>
6. Bisnis.com, "Resmi, Bea Cukai Cek Fisik Jalur Hijau Impor Secara Acak", 30 September 2025. <https://ekonomi.bisnis.com/read/20250930/259/1916135/resmi-bea-cukai-cek-fisik-jalur-hijau-impor-secara-acak>
7. PP 39 Tahun 2019 tentang perubahan PP 28/2008 (sanksi administrasi denda kepabeanan); DDTCNews, "Catat! Salah Beritahukan Nilai Pabean Bisa Kena Denda hingga 1.000%". <https://peraturan.bpk.go.id/Details/107867/pp-no-39-tahun-2019>
8. Netra Runtime, situs resmi dan dokumentasi. <https://netra.sh/>
9. DDTCNews, "DJBC Klaim Layanan Kepabeanan Makin Efisien, Untungkan Pengguna Jasa", 18 Juni 2023. <https://news.ddtc.co.id/berita/nasional/1795118/djbc-klaim-layanan-kepabeanan-makin-efisien-untungkan-pengguna-jasa>
