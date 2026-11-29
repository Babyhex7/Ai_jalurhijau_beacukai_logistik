// Generates the four synthetic demo shipment PDFs into public/demo-documents/.
// All companies, numbers and references are fictitious. Run: npm run demo:pdfs
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/demo-documents/", import.meta.url);
mkdirSync(OUT, { recursive: true });

const INK = rgb(0.11, 0.13, 0.12);
const MUTED = rgb(0.42, 0.45, 0.43);
const RULE = rgb(0.72, 0.74, 0.72);
const TINT = rgb(0.95, 0.96, 0.95);

const SHIPPER = [
  "SHENZHEN TECHNOLOGY MANUFACTURING CO., LTD.",
  "No. 88 Keji South Road, Nanshan District",
  "Shenzhen, Guangdong 518057, China",
];
const CONSIGNEE = ["PT MAJU JAYA INDONESIA", "Jl. Raya Cakung Cilincing Km 3 No. 12", "Jakarta Utara 14130, Indonesia"];
const ITEMS = [
  { no: 1, desc: "Handheld data terminal HT-200 (rugged PDA)", qty: 2000, unit: 12, ctns: 250, range: "1-250" },
  { no: 2, desc: "Handheld data terminal HT-350 (rugged PDA)", qty: 1500, unit: 14, ctns: 250, range: "251-500" },
];

async function makeDoc() {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const page = pdf.addPage([595.28, 841.89]);
  const t = (s, x, y, o = {}) =>
    page.drawText(String(s), { x, y, size: o.size ?? 8.5, font: o.bold ? bold : font, color: o.color ?? INK });
  const box = (x, y, w, h, fill) =>
    page.drawRectangle({ x, y, width: w, height: h, borderColor: RULE, borderWidth: 0.6, color: fill });
  const hr = (x1, x2, y) => page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness: 0.6, color: RULE });
  const right = (s, xr, y, o = {}) => {
    const w = (o.bold ? bold : font).widthOfTextAtSize(String(s), o.size ?? 8.5);
    t(s, xr - w, y, o);
  };
  const footer = (ref) => {
    hr(40, 555, 46);
    t("SPECIMEN — SYNTHETIC DEMO DOCUMENT for JalurHijau. Fictitious parties and values. Not valid for any customs purpose.", 40, 34, { size: 6.5, color: MUTED });
    right(`${ref}  ·  Page 1 of 1`, 555, 34, { size: 6.5, color: MUTED });
  };
  return { pdf, page, t, box, hr, right, footer, font, bold };
}

async function save(pdf, name, title) {
  pdf.setTitle(title);
  pdf.setAuthor("JalurHijau demo generator");
  pdf.setCreationDate(new Date("2026-11-02T08:00:00Z"));
  pdf.setModificationDate(new Date("2026-11-02T08:00:00Z"));
  writeFileSync(new URL(name, OUT), await pdf.save());
  console.log("wrote", name);
}

// ───────────────────────── Commercial Invoice ─────────────────────────
{
  const d = await makeDoc();
  const { t, box, hr, right } = d;
  SHIPPER.forEach((l, i) => t(l, 40, 790 - i * 11, { bold: i === 0, size: i === 0 ? 10 : 8 }));
  t("Tel +86 755 2600 0000  ·  export@sztm-demo.example", 40, 757, { size: 8, color: MUTED });
  right("COMMERCIAL INVOICE", 555, 790, { bold: true, size: 16 });
  hr(40, 555, 742);

  box(40, 650, 255, 84);
  t("SOLD TO / IMPORTER", 48, 722, { size: 7, color: MUTED, bold: true });
  t("Importer: PT MAJU JAYA INDONESIA", 48, 708, { bold: true });
  t(CONSIGNEE[1], 48, 696);
  t(CONSIGNEE[2], 48, 684);
  t("NPWP 01.234.567.8-041.000 (synthetic)", 48, 672, { color: MUTED });

  box(300, 650, 255, 84);
  const meta = [
    ["Invoice No.", "INV-2026-001"],
    ["Invoice Date", "02 November 2026"],
    ["B/L No.", "MAEU123456789"],
    ["Vessel / Voyage", "SAMUDRA PERTIWI V.248S"],
    ["Terms of Delivery", "FOB SHENZHEN"],
    ["Payment", "T/T 30 days after B/L date"],
  ];
  meta.forEach(([k, v], i) => {
    t(`${k}:`, 308, 722 - i * 12, { color: MUTED });
    t(v, 400, 722 - i * 12, { bold: k === "B/L No." });
  });

  t("Port of Loading: Shekou, Shenzhen, China", 40, 632);
  t("Port of Discharge: Tanjung Priok, Jakarta, Indonesia", 300, 632);

  // Items table
  const cols = [40, 62, 260, 330, 385, 440, 495, 555];
  box(40, 592, 515, 20, TINT);
  ["No", "Description of Goods", "HS Code", "Cartons", "Qty (pcs)", "Unit USD", "Amount USD"].forEach((h, i) =>
    t(h, cols[i] + 4, 599, { bold: true, size: 7.5 }),
  );
  ITEMS.forEach((it, r) => {
    const y = 576 - r * 18;
    t(it.no, cols[0] + 4, y);
    t(it.desc, cols[1] + 4, y);
    t("HS Code: 8471.30.10", cols[2] + 4, y, { size: 7 });
    right(`${it.ctns}`, cols[4] - 6, y);
    right(it.qty.toLocaleString("en-US"), cols[5] - 6, y);
    right(it.unit.toFixed(2), cols[6] - 6, y);
    right((it.qty * it.unit).toLocaleString("en-US", { minimumFractionDigits: 2 }), cols[7] - 6, y);
    hr(40, 555, y - 6);
  });

  const sy = 500;
  box(300, sy - 66, 255, 82);
  const totals = [
    ["Total Packages:", "500 CTNS"],
    ["Total Net Weight:", "11,800.00 KGS"],
    ["Total Gross Weight:", "12,500.00 KGS"],
    ["Total Quantity:", "3,500 PCS"],
  ];
  totals.forEach(([k, v], i) => {
    t(k, 308, sy - i * 13, { color: MUTED });
    right(v, 547, sy - i * 13);
  });
  t("Total Amount (FOB Shenzhen):", 308, sy - 56, { bold: true });
  right("USD 45,000.00", 547, sy - 56, { bold: true });

  t("SAY: US DOLLARS FORTY FIVE THOUSAND ONLY", 40, sy);
  t("Country of Origin: China", 40, sy - 14);
  t("Shipping Marks: MJI / JAKARTA / C/NO. 1-500", 40, sy - 28);
  t("Container: TGHU 7654321 (1 x 40' HC)", 40, sy - 42);

  t("For and on behalf of", 380, 360, { color: MUTED });
  t("SHENZHEN TECHNOLOGY MANUFACTURING CO., LTD.", 380, 348, { bold: true, size: 7.5 });
  hr(380, 555, 312);
  t("Authorized Signature", 380, 302, { color: MUTED, size: 7.5 });
  d.footer("INV-2026-001");
  await save(d.pdf, "commercial-invoice-INV-2026-001.pdf", "Commercial Invoice INV-2026-001");
}

// ───────────────────────── Packing List ─────────────────────────
{
  const d = await makeDoc();
  const { t, box, hr, right } = d;
  SHIPPER.forEach((l, i) => t(l, 40, 790 - i * 11, { bold: i === 0, size: i === 0 ? 10 : 8 }));
  right("PACKING LIST", 555, 790, { bold: true, size: 16 });
  hr(40, 555, 742);

  box(40, 662, 255, 72);
  t("CONSIGNEE", 48, 722, { size: 7, color: MUTED, bold: true });
  t("Consignee: PT MAJU JAYA INDONESIA", 48, 708, { bold: true });
  t(CONSIGNEE[1], 48, 696);
  t(CONSIGNEE[2], 48, 684);

  box(300, 662, 255, 72);
  [
    ["Packing List No.", "PL-2026-001"],
    ["Date", "02 November 2026"],
    ["Invoice Ref.", "INV-2026-001"],
    ["Bill of Lading No.", "MAEU123456789"],
    ["Container", "TGHU 7654321 / 40' HC"],
  ].forEach(([k, v], i) => {
    t(`${k}:`, 308, 722 - i * 12, { color: MUTED });
    t(v, 405, 722 - i * 12);
  });

  const cols = [40, 95, 285, 345, 405, 480, 555];
  box(40, 622, 515, 20, rgb(0.95, 0.96, 0.95));
  ["Carton No.", "Description", "HS Code", "Cartons", "Net Wt (KG)", "Gross Wt (KG)"].forEach((h, i) =>
    t(h, cols[i] + 4, 629, { bold: true, size: 7.5 }),
  );
  ITEMS.forEach((it, r) => {
    const y = 606 - r * 18;
    t(it.range, cols[0] + 4, y);
    t(it.desc, cols[1] + 4, y, { size: 7.5 });
    t("8471.30.10", cols[2] + 4, y);
    right(it.ctns, cols[4] - 6, y);
    right((it.ctns * 23.6).toLocaleString("en-US", { minimumFractionDigits: 2 }), cols[5] - 6, y);
    right((it.ctns * 25).toLocaleString("en-US", { minimumFractionDigits: 2 }), cols[6] - 6, y);
    hr(40, 555, y - 6);
  });

  const sy = 540;
  box(300, sy - 58, 255, 74);
  [
    ["HS Code:", "8471.30.10"],
    ["Total Packages:", "500 CTNS"],
    ["Total Net Weight:", "11,800.00 KGS"],
    ["Total Gross Weight:", "12,500.00 KGS"],
    ["Total Measurement:", "58.500 CBM"],
  ].forEach(([k, v], i) => {
    t(k, 308, sy - i * 13, { color: MUTED });
    right(v, 547, sy - i * 13, { bold: k.includes("Gross") || k.includes("Packages") });
  });
  t("Packing: export carton, 23.60 kg net / 25.00 kg gross per carton", 40, sy);
  t("Shipping Marks: MJI / JAKARTA / C/NO. 1-500", 40, sy - 14);
  d.footer("PL-2026-001");
  await save(d.pdf, "packing-list-PL-2026-001.pdf", "Packing List PL-2026-001");
}

// ───────────────────────── Bill of Lading ─────────────────────────
{
  const d = await makeDoc();
  const { t, box, hr, right } = d;
  t("SAMUDRA EXPRESS LINE", 40, 792, { bold: true, size: 13 });
  t("Synthetic carrier for demonstration", 40, 779, { size: 7.5, color: MUTED });
  right("BILL OF LADING", 555, 792, { bold: true, size: 15 });
  right("FOR PORT-TO-PORT OR COMBINED TRANSPORT", 555, 779, { size: 7, color: MUTED });

  const L = 40, M = 300, W = 255;
  box(L, 690, W, 70);
  t("SHIPPER", L + 8, 750, { size: 7, bold: true, color: MUTED });
  SHIPPER.forEach((l, i) => t(l, L + 8, 736 - i * 11, { size: 7.5 }));

  box(M, 690, W, 70);
  t("B/L No.", M + 8, 750, { size: 7, bold: true, color: MUTED });
  t("MAEU123456789", M + 8, 733, { bold: true, size: 12 });
  t("Booking No.: SZX2610448", M + 8, 714, { size: 7.5 });
  t("Number of original B/L: THREE (3)", M + 8, 702, { size: 7.5 });

  box(L, 612, W, 74);
  t("CONSIGNEE", L + 8, 676, { size: 7, bold: true, color: MUTED });
  t("PT. MAJU JAYA INDONESIA", L + 8, 662, { size: 8.5, bold: true });
  t("JL. RAYA CAKUNG CILINCING KM 3 NO. 12", L + 8, 650, { size: 7.5 });
  t("JAKARTA UTARA 14130, INDONESIA", L + 8, 639, { size: 7.5 });

  box(M, 612, W, 74);
  t("NOTIFY PARTY", M + 8, 676, { size: 7, bold: true, color: MUTED });
  t("SAME AS CONSIGNEE", M + 8, 662, { size: 7.5 });

  box(L, 572, W / 2, 36); t("VESSEL / VOYAGE", L + 6, 598, { size: 6.5, color: MUTED, bold: true }); t("SAMUDRA PERTIWI V.248S", L + 6, 584, { size: 7.5 });
  box(L + W / 2, 572, W / 2, 36); t("PORT OF LOADING", L + W / 2 + 6, 598, { size: 6.5, color: MUTED, bold: true }); t("SHEKOU, CHINA", L + W / 2 + 6, 584, { size: 7.5 });
  box(M, 572, W / 2, 36); t("PORT OF DISCHARGE", M + 6, 598, { size: 6.5, color: MUTED, bold: true }); t("TANJUNG PRIOK, JAKARTA", M + 6, 584, { size: 7.5 });
  box(M + W / 2, 572, W / 2, 36); t("FREIGHT", M + W / 2 + 6, 598, { size: 6.5, color: MUTED, bold: true }); t("COLLECT", M + W / 2 + 6, 584, { size: 7.5 });

  // particulars
  box(L, 400, 515, 166);
  const pc = [L, 150, 230, 420, 555];
  ["Container / Seal", "No. of Pkgs", "Description of Goods (said to contain)", "Gross Weight"].forEach((h, i) =>
    t(h, pc[i] + 6, 554, { size: 7, bold: true }),
  );
  hr(L, 555, 548);
  t("TGHU 7654321", pc[0] + 6, 534);
  t("Seal SE-2049381", pc[0] + 6, 522, { size: 7.5 });
  t("40' HC  FCL/FCL", pc[0] + 6, 510, { size: 7.5 });
  t("500 CTNS", pc[1] + 6, 534, { bold: true });
  t("HANDHELD DATA TERMINALS", pc[2] + 6, 534);
  t("(RUGGED PDA) HT-200 / HT-350", pc[2] + 6, 522);
  t("INVOICE NO. INV-2026-001", pc[2] + 6, 506, { size: 7.5 });
  t("SHIPPED ON BOARD 05 NOV 2026", pc[2] + 6, 494, { size: 7.5 });
  t("12,800.00 KGS", pc[3] + 6, 534, { bold: true });
  t("58.500 CBM", pc[3] + 6, 522, { size: 7.5 });

  t("Total Number of Packages: 500 CTNS", L + 8, 420, { bold: true });
  t("Gross Weight: 12,800.00 KGS", M + 8, 420, { bold: true });
  t("SAY: FIVE HUNDRED (500) CARTONS ONLY", L + 8, 406, { size: 7.5, color: MUTED });

  t("Place and date of issue: SHENZHEN, 05 NOV 2026", L, 370);
  t("Signed as agent for the carrier SAMUDRA EXPRESS LINE", L, 356, { color: MUTED });
  hr(380, 555, 330);
  t("Authorized Signature", 380, 320, { size: 7.5, color: MUTED });
  d.footer("B/L MAEU123456789");
  await save(d.pdf, "bill-of-lading-MAEU123456789.pdf", "Bill of Lading MAEU123456789");
}

// ───────────────────────── Draft PIB ─────────────────────────
{
  const d = await makeDoc();
  const { t, box, hr, right } = d;
  t("PEMBERITAHUAN IMPOR BARANG (PIB)", 40, 792, { bold: true, size: 13 });
  t("BC 2.0  ·  DRAFT INTERNAL — BELUM DIAJUKAN", 40, 778, { size: 8, color: MUTED });
  right("DRAFT", 555, 790, { bold: true, size: 14, color: rgb(0.7, 0.2, 0.2) });
  right("Disiapkan oleh: PT Sinar Logistik Nusantara (PPJK, sintetis)", 555, 777, { size: 7, color: MUTED });
  hr(40, 555, 768);

  t("Kantor Pabean: KPU Bea dan Cukai Tipe A Tanjung Priok", 40, 754);
  t("Jenis PIB: Biasa  ·  Jenis Impor: Untuk Dipakai  ·  Cara Pembayaran: Biasa/Tunai", 40, 742, { color: MUTED });

  const section = (y, title) => {
    box(40, y - 4, 515, 16, rgb(0.95, 0.96, 0.95));
    t(title, 46, y, { bold: true, size: 8 });
  };
  const row = (y, k, v, o = {}) => {
    t(k, 46, y, { color: MUTED });
    t(v, 230, y, o);
  };

  section(718, "A. PEMASOK");
  row(700, "Nama Pemasok", "SHENZHEN TECHNOLOGY MANUFACTURING CO., LTD.");
  row(688, "Negara", "CN — China");

  section(664, "B. IMPORTIR");
  row(646, "NPWP", "01.234.567.8-041.000");
  row(634, "Nama Importir", "PT MAJU JAYA INDONESIA", { bold: true });
  row(622, "Alamat", "Jl. Raya Cakung Cilincing Km 3 No. 12, Jakarta Utara 14130");

  section(598, "C. DATA PENGANGKUTAN");
  row(580, "Sarana Pengangkut", "SAMUDRA PERTIWI V.248S");
  row(568, "Nomor B/L", "MAEU123456789", { bold: true });
  row(556, "Tanggal B/L", "05-11-2026");
  row(544, "Pelabuhan Muat / Tujuan", "CNSHK Shekou / IDTPP Tanjung Priok");
  row(532, "Nomor Invoice", "INV-2026-001 tgl 02-11-2026");

  section(508, "D. DATA BARANG & KEMASAN");
  row(490, "Jumlah dan Jenis Kemasan", "480 CT (Karton)", { bold: true });
  row(478, "Berat Kotor (kg)", "12.500,00");
  row(466, "Berat Bersih (kg)", "11.800,00");
  row(454, "Nomor Peti Kemas", "TGHU7654321 (40 HC, FCL)");

  section(430, "E. DATA HARGA");
  row(412, "Valuta", "USD");
  row(400, "Cara Penyerahan (Incoterm)", "FOB");
  row(388, "Nilai FOB", "45.000,00", { bold: true });
  row(376, "Freight", "1.200,00");
  row(364, "Asuransi", "150,00");
  row(352, "Nilai CIF (Nilai Pabean)", "46.350,00");

  section(328, "F. URAIAN BARANG");
  const cols = [40, 70, 300, 380, 450, 555];
  ["No", "Uraian Barang", "Pos Tarif/HS", "Jumlah", "Negara Asal"].forEach((h, i) => t(h, cols[i] + 6, 306, { bold: true, size: 7.5 }));
  hr(40, 555, 300);
  t("1", cols[0] + 6, 288);
  t("Handheld data terminal HT-200 / HT-350 (rugged PDA)", cols[1] + 6, 288, { size: 7.5 });
  t("Pos Tarif/HS: 8471.30.90", cols[2] + 6, 288, { size: 7.5, bold: true });
  t("3.500 PCE", cols[3] + 6, 288);
  t("CN", cols[4] + 6, 288);
  hr(40, 555, 280);

  t("Catatan: Draft ini merupakan data internal sebelum pengajuan melalui CEISA.", 40, 250, { size: 7.5, color: MUTED });
  d.footer("Draft PIB · Ref MAEU123456789");
  await save(d.pdf, "draft-pib-MAEU123456789.pdf", "Draft PIB MAEU123456789");
}

// ───────────────────────── Clean Bill of Lading (12,500 KG, PT MAJU JAYA INDONESIA) ─────────────────────────
{
  const d = await makeDoc();
  const { t, box, hr, right } = d;
  t("SAMUDRA EXPRESS LINE", 40, 792, { bold: true, size: 13 });
  t("Synthetic carrier for demonstration", 40, 779, { size: 7.5, color: MUTED });
  right("BILL OF LADING", 555, 792, { bold: true, size: 15 });
  right("FOR PORT-TO-PORT OR COMBINED TRANSPORT", 555, 779, { size: 7, color: MUTED });

  const L = 40, M = 300, W = 255;
  box(L, 690, W, 70);
  t("SHIPPER", L + 8, 750, { size: 7, bold: true, color: MUTED });
  SHIPPER.forEach((l, i) => t(l, L + 8, 736 - i * 11, { size: 7.5 }));

  box(M, 690, W, 70);
  t("B/L No.", M + 8, 750, { size: 7, bold: true, color: MUTED });
  t("MAEU123456789", M + 8, 733, { bold: true, size: 12 });
  t("Booking No.: SZX2610448", M + 8, 714, { size: 7.5 });

  box(L, 612, W, 74);
  t("CONSIGNEE", L + 8, 676, { size: 7, bold: true, color: MUTED });
  t("PT MAJU JAYA INDONESIA", L + 8, 662, { size: 8.5, bold: true });
  t("JL. RAYA CAKUNG CILINCING KM 3 NO. 12", L + 8, 650, { size: 7.5 });
  t("JAKARTA UTARA 14130, INDONESIA", L + 8, 639, { size: 7.5 });

  box(M, 612, W, 74);
  t("NOTIFY PARTY", M + 8, 676, { size: 7, bold: true, color: MUTED });
  t("SAME AS CONSIGNEE", M + 8, 662, { size: 7.5 });

  box(L, 420, 515, 160);
  t("Total Number of Packages: 500 CTNS", L + 8, 520, { bold: true });
  t("Gross Weight: 12,500.00 KGS", M + 8, 520, { bold: true });
  t("HANDHELD DATA TERMINALS HT-200 / HT-350 · INVOICE INV-2026-001", L + 8, 496, { size: 7.5 });
  hr(380, 555, 330);
  t("Authorized Signature", 380, 320, { size: 7.5, color: MUTED });
  d.footer("B/L MAEU123456789 (Clean)");
  await save(d.pdf, "clean-bill-of-lading-MAEU123456789.pdf", "Clean Bill of Lading MAEU123456789");
}

// ───────────────────────── Clean Draft PIB (HS 8471.30.10, 500 CTNS, FOB 45,000) ─────────────────────────
async function makeDraftPibVariant(fileName, { hsCode, packages, incoterm, valueLabel, valueAmount }) {
  const d = await makeDoc();
  const { t, box, hr, right } = d;
  t("PEMBERITAHUAN IMPOR BARANG (PIB)", 40, 792, { bold: true, size: 13 });
  t("BC 2.0  ·  DRAFT INTERNAL — BELUM DIAJUKAN", 40, 778, { size: 8, color: MUTED });
  right("DRAFT", 555, 790, { bold: true, size: 14, color: rgb(0.1, 0.45, 0.32) });
  hr(40, 555, 768);

  const section = (y, title) => {
    box(40, y - 4, 515, 16, rgb(0.95, 0.96, 0.95));
    t(title, 46, y, { bold: true, size: 8 });
  };
  const row = (y, k, v, o = {}) => {
    t(k, 46, y, { color: MUTED });
    t(v, 230, y, o);
  };

  section(718, "A. PEMASOK");
  row(700, "Nama Pemasok", "SHENZHEN TECHNOLOGY MANUFACTURING CO., LTD.");

  section(664, "B. IMPORTIR");
  row(646, "NPWP", "01.234.567.8-041.000");
  row(634, "Nama Importir", "PT MAJU JAYA INDONESIA", { bold: true });

  section(598, "C. DATA PENGANGKUTAN");
  row(580, "Nomor B/L", "MAEU123456789", { bold: true });
  row(568, "Nomor Invoice", "INV-2026-001 tgl 02-11-2026");

  section(524, "D. DATA BARANG & KEMASAN");
  row(506, "Jumlah dan Jenis Kemasan", packages, { bold: true });
  row(494, "Berat Kotor (kg)", "12.500,00");
  row(482, "Berat Bersih (kg)", "11.800,00");

  section(444, "E. DATA HARGA");
  row(426, "Valuta", "USD");
  row(414, "Cara Penyerahan (Incoterm)", incoterm, { bold: true });
  row(402, valueLabel, valueAmount, { bold: true });

  section(360, "F. URAIAN BARANG");
  t("1  Handheld data terminal HT-200 / HT-350", 46, 336, { size: 8 });
  t(`Pos Tarif/HS: ${hsCode}`, 310, 336, { size: 8, bold: true });
  d.footer(`Draft PIB · ${incoterm}`);
  await save(d.pdf, fileName, `Draft PIB ${incoterm}`);
}

await makeDraftPibVariant("clean-draft-pib-MAEU123456789.pdf", {
  hsCode: "8471.30.10",
  packages: "500 CT (Karton)",
  incoterm: "FOB",
  valueLabel: "Nilai FOB",
  valueAmount: "45.000,00",
});

await makeDraftPibVariant("incoterm-draft-pib-MAEU123456789.pdf", {
  hsCode: "8471.30.10",
  packages: "500 CT (Karton)",
  incoterm: "CIF",
  valueLabel: "Total Value",
  valueAmount: "46.350,00",
});
