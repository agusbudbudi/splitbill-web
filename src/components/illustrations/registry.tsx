/**
 * SplitBill icon library registry: the one list of every custom icon and spot
 * illustration, with a unique id each. scripts/icon-library.tsx turns it into
 * the "SplitBill Icon Library" artifact; the same id is stamped on the SVG as
 * `data-icon` so a rendered icon can be traced back here.
 *
 * Id rules (checked by the script):
 *   sb-<tier>-<subject>[-<variant>], lowercase kebab-case, e.g. sb-mini-tax.
 *   Unique, never reused, never renamed once published.
 *
 * Before drawing a new icon, search this list (tags) for one to reuse.
 * Not imported by app code, so it adds nothing to the bundle.
 */
import * as React from "react";
import {
  AllFeaturesMiniIcon,
  CheckMiniIcon,
  CloudSaveMiniIcon,
  DiscountMiniIcon,
  EmailMiniIcon,
  FriendsMiniIcon,
  ManualInputMiniIcon,
  NavActivityMiniIcon,
  NavHomeMiniIcon,
  NavInvoiceMiniIcon,
  NavScanMiniIcon,
  NavSplitBillMiniIcon,
  OtherCostMiniIcon,
  PaymentStatusMiniIcon,
  ReceiptItemsMiniIcon,
  ScanAiMiniIcon,
  ServiceMiniIcon,
  ShareMiniIcon,
  CopyMiniIcon,
  TrashMiniIcon,
  SplitLaterMiniIcon,
  TaxMiniIcon,
  TransferMiniIcon,
  VipMiniIcon,
  WalletMiniIcon,
} from "./icons/MiniIcons";
import { EmptyReceiptSpot } from "./spot/EmptyReceiptSpot";
import { ScanReceiptSpot } from "./spot/ScanReceiptSpot";
import { ScanLockedSpot } from "./spot/ScanLockedSpot";
import { ScanUnreadableSpot } from "./spot/ScanUnreadableSpot";
import { ScanOfflineSpot } from "./spot/ScanOfflineSpot";
import { ReceiptMismatchSpot } from "./spot/ReceiptMismatchSpot";
import { RatingSpot } from "./spot/RatingSpot";
import { BillNotFoundSpot } from "./spot/BillNotFoundSpot";
import type { HueName } from "./spot/tokens";

export type IconTier = "mini" | "spot";

export interface IconEntry {
  /** Unique id: sb-<tier>-<subject>[-<variant>] */
  id: string;
  /** Short human name (Indonesian, as used in the UI) */
  name: string;
  tier: IconTier;
  /** Exported component name */
  component: string;
  /** Import path for app code */
  importPath: string;
  /** Hue the icon is used with (mini icons) */
  hue?: HueName;
  /** One-line meaning: what the picture says */
  description: string;
  /** Search words for reuse (Indonesian + English) */
  tags: string[];
  /** Where it is used today */
  usedIn: string[];
  /** YYYY-MM-DD */
  addedOn: string;
  /** Renders the icon at the given size class */
  render: (className: string) => React.ReactElement;
}

const MINI = "@/components/illustrations/icons/MiniIcons";

export const ICONS: IconEntry[] = [
  {
    id: "sb-mini-tax",
    name: "Pajak",
    tier: "mini",
    component: "TaxMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Struk dengan tanda persen dan garis total: pajak atas tagihan.",
    tags: ["pajak", "tax", "ppn", "pb1", "persen", "percent", "struk", "receipt"],
    usedIn: ["Split bill step 2: Biaya Tambahan, tile Pajak"],
    addedOn: "2026-12-27",
    render: (c) => <TaxMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-service-charge",
    name: "Service",
    tier: "mini",
    component: "ServiceMiniIcon",
    importPath: MINI,
    hue: "amber",
    description: "Cloche saji di atas nampan: service charge restoran.",
    tags: ["service", "service charge", "layanan", "restoran", "restaurant", "makan", "food", "cloche"],
    usedIn: ["Split bill step 2: Biaya Tambahan, tile Service"],
    addedOn: "2026-12-27",
    render: (c) => <ServiceMiniIcon className={c} hue="amber" />,
  },
  {
    id: "sb-mini-discount",
    name: "Diskon",
    tier: "mini",
    component: "DiscountMiniIcon",
    importPath: MINI,
    hue: "green",
    description: "Badge promo bergerigi dengan tanda persen: potongan harga.",
    tags: ["diskon", "discount", "promo", "potongan", "cashback", "voucher", "sale", "badge", "persen"],
    usedIn: ["Split bill step 2: Biaya Tambahan, tile Diskon"],
    addedOn: "2026-12-27",
    render: (c) => <DiscountMiniIcon className={c} hue="green" />,
  },
  {
    id: "sb-mini-other-cost",
    name: "Lainnya",
    tier: "mini",
    component: "OtherCostMiniIcon",
    importPath: MINI,
    hue: "violet",
    description: "Kalkulator: biaya lain dengan nominal bebas.",
    tags: ["lainnya", "other", "custom", "nominal", "kalkulator", "calculator", "hitung", "ongkir", "parkir"],
    usedIn: ["Split bill step 2: Biaya Tambahan, tile Lainnya"],
    addedOn: "2026-12-27",
    render: (c) => <OtherCostMiniIcon className={c} hue="violet" />,
  },
  {
    id: "sb-mini-scan-ai",
    name: "Scan AI",
    tier: "mini",
    component: "ScanAiMiniIcon",
    importPath: MINI,
    hue: "violet",
    description: "Viewfinder dengan sudut scan dan sparkle: scan struk pakai AI.",
    tags: ["scan", "ai", "kamera", "camera", "foto", "otomatis", "magic", "sparkle", "viewfinder"],
    usedIn: [
      "Split bill step 2: tab metode input, Scan AI",
      "Split bill step 2: tombol Mulai Scan AI",
      "Banner Kelebihan Scan AI (AIScanBenefits)",
      "Kartu sukses setelah import hasil scan: tombol Scan struk lain",
      "Strip kuota Scan AI di atas tab (AIScanQuotaBanner)",
      "Banner promo login di tab Input Manual (AIScanPromoBanner)",
      "Tutorial split bill step 2",
    ],
    addedOn: "2026-12-27",
    render: (c) => <ScanAiMiniIcon className={c} hue="violet" />,
  },
  {
    id: "sb-mini-manual-input",
    name: "Input manual",
    tier: "mini",
    component: "ManualInputMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Clipboard dengan baris isian: isi data sendiri secara manual.",
    tags: ["manual", "input", "isi", "form", "clipboard", "catat", "list", "daftar", "tulis"],
    usedIn: ["Split bill step 2: tab metode input, Input Manual"],
    addedOn: "2026-12-27",
    render: (c) => <ManualInputMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-email",
    name: "Email",
    tier: "mini",
    component: "EmailMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Amplop dengan lipatan: masuk/daftar atau kirim lewat email.",
    tags: ["email", "surel", "mail", "amplop", "envelope", "login", "masuk", "daftar", "pesan"],
    usedIn: ["AuthModal: tombol Masuk dengan Email"],
    addedOn: "2026-12-27",
    render: (c) => <EmailMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-friends",
    name: "Teman",
    tier: "mini",
    component: "FriendsMiniIcon",
    importPath: MINI,
    hue: "amber",
    description: "Dua orang (yang belakang lebih muda warnanya): teman, peserta, atau grup split bill.",
    tags: ["teman", "friends", "peserta", "participant", "orang", "people", "grup", "group", "anggota", "member"],
    usedIn: [
      "Split bill step 2: banner peserta kurang dari 2 (amber)",
      "Split bill step 1: Teman Tersimpan (blue)",
      "Tutorial split bill step 1 (blue)",
    ],
    addedOn: "2026-12-27",
    render: (c) => <FriendsMiniIcon className={c} hue="amber" />,
  },
  {
    id: "sb-mini-check",
    name: "Centang",
    tier: "mini",
    component: "CheckMiniIcon",
    importPath: MINI,
    hue: "green",
    description: "Lingkaran solid dengan centang putih: berhasil, selesai, atau poin keuntungan.",
    tags: ["centang", "ceklis", "check", "checklist", "sukses", "success", "berhasil", "done", "selesai", "benefit", "ok"],
    usedIn: [
      "Kartu sukses setelah import hasil scan (36px)",
      "Daftar keuntungan daftar gratis di hasil scan (16px)",
      "AuthModal: daftar keuntungan (16px)",
      "Tile Tambah Cepat: penanda Sudah ditambah (12px)",
    ],
    addedOn: "2026-12-27",
    render: (c) => <CheckMiniIcon className={c} hue="green" />,
  },
  {
    id: "sb-mini-wallet",
    name: "Dompet",
    tier: "mini",
    component: "WalletMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Dompet dengan tutup dan kancing: metode pembayaran atau tujuan transfer.",
    tags: ["dompet", "wallet", "pembayaran", "payment", "rekening", "e-wallet", "transfer", "bayar", "metode"],
    usedIn: ["Tutorial split bill step 3: Dompet penerima", "Split bill step 3: empty state dompet penerima"],
    addedOn: "2026-12-27",
    render: (c) => <WalletMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-all-features",
    name: "Semua Fitur",
    tier: "mini",
    component: "AllFeaturesMiniIcon",
    importPath: MINI,
    hue: "violet",
    description: "Grid 2x2 tile fitur, tile terakhir berpanah: lihat semua fitur / menu lengkap.",
    tags: ["semua fitur", "all features", "menu", "grid", "apps", "lihat semua", "see all", "katalog", "lainnya", "more"],
    usedIn: ["Navbar tray Fitur (desktop): tile Lihat semua fitur"],
    addedOn: "2026-12-27",
    render: (c) => <AllFeaturesMiniIcon className={c} hue="violet" />,
  },
  {
    id: "sb-mini-receipt-items",
    name: "Daftar Item",
    tier: "mini",
    component: "ReceiptItemsMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Struk bergerigi dengan tiga baris item (bullet + nama): jumlah item / daftar pesanan.",
    tags: ["item", "daftar", "list", "struk", "receipt", "pesanan", "order", "total item", "jumlah"],
    usedIn: ["Split bill step 2: footer Total N item"],
    addedOn: "2026-12-28",
    render: (c) => <ReceiptItemsMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-cloud-save",
    name: "Simpan ke Akun",
    tier: "mini",
    component: "CloudSaveMiniIcon",
    importPath: MINI,
    hue: "amber",
    description: "Awan dengan panah naik: simpan data ke akun supaya tidak hilang (belum tersimpan / backup).",
    tags: ["simpan", "save", "cloud", "awan", "backup", "sync", "akun", "account", "belum tersimpan", "draft"],
    usedIn: ["Banner draft tamu di ringkasan split bill (SecureDraftBanner)"],
    addedOn: "2026-12-28",
    render: (c) => <CloudSaveMiniIcon className={c} hue="amber" />,
  },
  {
    id: "sb-mini-transfer",
    name: "Transfer",
    tier: "mini",
    component: "TransferMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Dua panah berlawanan di tile membulat: instruksi transfer / siapa kirim uang ke siapa.",
    tags: ["transfer", "kirim uang", "bayar", "settlement", "pelunasan", "tukar", "exchange", "instruksi"],
    usedIn: ["Ringkasan split bill: section Instruksi Transfer"],
    addedOn: "2026-12-28",
    render: (c) => <TransferMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-payment-status",
    name: "Status Bayar",
    tier: "mini",
    component: "PaymentStatusMiniIcon",
    importPath: MINI,
    hue: "green",
    description: "Papan klip dengan dua baris tercentang: pantau siapa yang sudah bayar / lunas.",
    tags: ["status bayar", "monitor", "pantau", "lunas", "checklist", "tagihan", "collect money", "tracking", "paid"],
    usedIn: ["Detail split bill: baris Pantau status bayar (MonitorStatusButton)"],
    addedOn: "2026-12-28",
    render: (c) => <PaymentStatusMiniIcon className={c} hue="green" />,
  },
  {
    id: "sb-mini-share",
    name: "Bagikan",
    tier: "mini",
    component: "ShareMiniIcon",
    importPath: MINI,
    hue: "green",
    description: "Kartu gambar dengan panah keluar di pojok: bagikan rincian sebagai gambar atau link.",
    tags: ["bagikan", "share", "kirim", "send", "gambar", "image", "link", "export", "sosmed", "whatsapp"],
    usedIn: ["Split bill step 4: banner di atas tombol Simpan & bagikan", "Dompet saya (/member/wallet): tombol Bagikan di kartu"],
    addedOn: "2026-12-28",
    render: (c) => <ShareMiniIcon className={c} hue="green" />,
  },
  {
    id: "sb-mini-copy",
    name: "Salin",
    tier: "mini",
    component: "CopyMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Dua lembar bertumpuk, lembar depan berisi baris teks: salin nomor rekening atau teks.",
    tags: ["salin", "copy", "duplikat", "clipboard", "nomor", "rekening", "teks", "text"],
    usedIn: ["Dompet saya (/member/wallet): tombol Salin di kartu"],
    addedOn: "2026-12-30",
    render: (c) => <CopyMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-trash",
    name: "Hapus",
    tier: "mini",
    component: "TrashMiniIcon",
    importPath: MINI,
    hue: "rose",
    description: "Tempat sampah dengan tutup dan pegangan, dua garis putih: hapus data. Hue rose khusus aksi destruktif.",
    tags: ["hapus", "delete", "remove", "buang", "trash", "sampah", "bin", "destruktif"],
    usedIn: ["Dompet saya (/member/wallet): tombol Hapus di kartu"],
    addedOn: "2026-12-30",
    render: (c) => <TrashMiniIcon className={c} hue="rose" />,
  },
  {
    id: "sb-mini-vip",
    name: "VIP",
    tier: "mini",
    component: "VipMiniIcon",
    importPath: MINI,
    hue: "royal",
    description: "Badge perisai melengkung: bingkai royal, muka emas berkilau bertulisan VIP. Penanda member VIP (dua hue, pengecualian).",
    tags: ["vip", "member", "premium", "langganan", "subscription", "badge", "permata", "gem", "eksklusif"],
    usedIn: [
      "Badge VIP di avatar: navbar homepage (desktop + drawer), Header, SidebarProfileCard, ProfilePanel",
      "Halaman /subscription: header, kartu promo + tabel perbandingan (MembershipPanel), ActiveSubscriptionCard",
      "PremiumBanner, chip VIP di AIScanQuotaBanner",
    ],
    addedOn: "2026-12-27",
    render: (c) => <VipMiniIcon className={c} />,
  },
  {
    id: "sb-mini-nav-home",
    name: "Nav Home",
    tier: "mini",
    component: "NavHomeMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Rumah beratap membulat dengan pintu putih: menu Home. Aktif hue blue, tidak aktif hue slate.",
    tags: ["home", "beranda", "rumah", "house", "nav", "navigasi", "menu", "tab"],
    usedIn: ["Bottom nav mobile (Footer): Home"],
    addedOn: "2026-12-28",
    render: (c) => <NavHomeMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-nav-split-bill",
    name: "Nav Split Bill",
    tier: "mini",
    component: "NavSplitBillMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Struk utuh dengan garis sobekan putih bentuk petir (3 ruas) di tengah: menu Split Bill. Aktif hue blue, tidak aktif hue slate.",
    tags: ["split bill", "patungan", "bagi", "split", "sobek", "robek", "tear", "struk", "receipt", "nav", "navigasi", "menu", "tab"],
    usedIn: ["Bottom nav mobile (Footer): Split Bill"],
    addedOn: "2026-12-28",
    render: (c) => <NavSplitBillMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-nav-invoice",
    name: "Nav Invoice",
    tier: "mini",
    component: "NavInvoiceMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Dokumen dengan sudut terlipat dan dua baris teks: menu Invoice. Aktif hue blue, tidak aktif hue slate.",
    tags: ["invoice", "tagihan", "dokumen", "document", "faktur", "nav", "navigasi", "menu", "tab"],
    usedIn: ["Bottom nav mobile (Footer): Invoice"],
    addedOn: "2026-12-28",
    render: (c) => <NavInvoiceMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-nav-activity",
    name: "Nav Aktivitas",
    tier: "mini",
    component: "NavActivityMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Jam bulat dengan jarum putih: menu Aktivitas / riwayat. Aktif hue blue, tidak aktif hue slate.",
    tags: ["aktivitas", "activity", "riwayat", "history", "jam", "clock", "nav", "navigasi", "menu", "tab"],
    usedIn: ["Bottom nav mobile (Footer): Aktivitas"],
    addedOn: "2026-12-28",
    render: (c) => <NavActivityMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-nav-scan",
    name: "Nav Scan",
    tier: "mini",
    component: "NavScanMiniIcon",
    importPath: MINI,
    hue: "blue",
    description: "Struk di dalam empat sudut bracket scan: tombol Scan struk di tengah bottom nav. Prop onColor = versi putih untuk di atas tombol berwarna.",
    tags: ["scan", "kamera", "camera", "foto", "struk", "receipt", "nav", "fab", "tombol tengah", "ai"],
    usedIn: ["Bottom nav mobile (Footer): tombol Scan di tengah (onColor)", "Sheet Mau split gimana?: opsi Split sekarang (blue)"],
    addedOn: "2026-12-28",
    render: (c) => <NavScanMiniIcon className={c} hue="blue" />,
  },
  {
    id: "sb-mini-split-later",
    name: "Split nanti",
    tier: "mini",
    component: "SplitLaterMiniIcon",
    importPath: MINI,
    hue: "amber",
    description: "Struk pudar dengan badge jam di pojok kanan bawah: simpan struk sekarang, split nanti.",
    tags: ["split later", "nanti", "later", "simpan", "save", "tunda", "jam", "clock", "struk", "receipt", "draft"],
    usedIn: ["Sheet Mau split gimana?: opsi Simpan, split nanti"],
    addedOn: "2026-12-28",
    render: (c) => <SplitLaterMiniIcon className={c} hue="amber" />,
  },
  {
    id: "sb-spot-empty-receipt",
    name: "Struk kosong",
    tier: "spot",
    component: "EmptyReceiptSpot",
    importPath: "@/components/illustrations/spot/EmptyReceiptSpot",
    description: "Struk biru dengan slot dashed putih dan badge plus hijau: belum ada item, tambah yang pertama. Solid gradient multi-warna (biru, hijau, amber, ungu).",
    tags: ["kosong", "empty", "empty state", "struk", "receipt", "item", "tambah", "add", "list"],
    usedIn: ["Split bill step 2: empty state Rincian Belanja"],
    addedOn: "2026-12-27",
    render: (c) => <EmptyReceiptSpot className={c} />,
  },
  {
    id: "sb-spot-scan-receipt",
    name: "Scan struk",
    tier: "spot",
    component: "ScanReceiptSpot",
    importPath: "@/components/illustrations/spot/ScanReceiptSpot",
    description: "Struk biru di dalam bracket scan ungu dengan garis scan amber, sedang memindai: baris di atas garis tegas, di bawahnya pudar, jejak cahaya putih di atas garis. Solid gradient multi-warna (biru, ungu, amber).",
    tags: ["scan", "kamera", "camera", "foto", "photo", "struk", "receipt", "upload", "ai"],
    usedIn: ["Split bill step 2: area Scan AI", "Split later: upload struk (ReceiptImagePicker)", "ScanSessionModal: fallback saat scan tanpa foto"],
    addedOn: "2026-12-27",
    render: (c) => <ScanReceiptSpot className={c} />,
  },
  {
    id: "sb-spot-scan-locked",
    name: "Scan terkunci",
    tier: "spot",
    component: "ScanLockedSpot",
    importPath: "@/components/illustrations/spot/ScanLockedSpot",
    description: "Struk biru (baris pudar) di bracket scan ungu dengan badge gembok amber, tanpa garis scan: kuota scan habis, perlu daftar atau upgrade.",
    tags: ["kuota", "quota", "habis", "limit", "terkunci", "locked", "gembok", "lock", "scan", "upgrade", "vip", "daftar"],
    usedIn: ["Split bill step 2: Scan AI saat kuota tamu/gratis habis", "ScanSessionModal: scan gagal karena kuota habis (tamu & user)"],
    addedOn: "2026-12-27",
    render: (c) => <ScanLockedSpot className={c} />,
  },
  {
    id: "sb-spot-scan-unreadable",
    name: "Scan tidak terbaca",
    tier: "spot",
    component: "ScanUnreadableSpot",
    importPath: "@/components/illustrations/spot/ScanUnreadableSpot",
    description: "Struk biru dengan baris bergelombang (kabur) di bracket scan ungu dan badge tanda tanya amber: AI gagal membaca struk, coba foto ulang.",
    tags: ["gagal", "failed", "kabur", "blur", "tidak terbaca", "unreadable", "scan", "struk", "receipt", "error", "foto ulang", "retake"],
    usedIn: ["ScanSessionModal: scan gagal (AI gagal / error tidak dikenal)"],
    addedOn: "2026-12-29",
    render: (c) => <ScanUnreadableSpot className={c} />,
  },
  {
    id: "sb-spot-scan-offline",
    name: "Scan offline",
    tier: "spot",
    component: "ScanOfflineSpot",
    importPath: "@/components/illustrations/spot/ScanOfflineSpot",
    description: "Struk biru (baris pudar) di bracket scan ungu dengan badge slate wifi dicoret: koneksi putus saat scan, cek internet lalu coba lagi.",
    tags: ["offline", "koneksi", "connection", "internet", "wifi", "jaringan", "network", "putus", "scan", "struk", "retry", "coba lagi"],
    usedIn: ["ScanSessionModal: scan gagal karena koneksi putus"],
    addedOn: "2026-12-29",
    render: (c) => <ScanOfflineSpot className={c} />,
  },
  {
    id: "sb-spot-receipt-mismatch",
    name: "Total tidak cocok",
    tier: "spot",
    component: "ReceiptMismatchSpot",
    importPath: "@/components/illustrations/spot/ReceiptMismatchSpot",
    description: "Struk biru dengan baris total ditandai amber dan badge tanda seru: total belum cocok, cek lagi dengan struk.",
    tags: ["selisih", "mismatch", "tidak cocok", "beda", "warning", "peringatan", "cek", "total", "struk", "receipt", "error"],
    usedIn: ["Split bill step 2: sheet Total belum cocok sama struk"],
    addedOn: "2026-12-27",
    render: (c) => <ReceiptMismatchSpot className={c} />,
  },
  {
    id: "sb-spot-rating",
    name: "Kasih rating",
    tier: "spot",
    component: "RatingSpot",
    importPath: "@/components/illustrations/spot/RatingSpot",
    description: "Bubble chat biru berisi deretan bintang dengan badge bintang amber: minta review / rating aplikasi.",
    tags: ["rating", "review", "ulasan", "bintang", "star", "feedback", "testimoni", "nilai", "suka"],
    usedIn: ["Floating card ReviewBanner di detail split bill"],
    addedOn: "2026-12-28",
    render: (c) => <RatingSpot className={c} />,
  },
  {
    id: "sb-spot-bill-not-found",
    name: "Bill tidak ditemukan",
    tier: "spot",
    component: "BillNotFoundSpot",
    importPath: "@/components/illustrations/spot/BillNotFoundSpot",
    description: "Struk biru pudar dengan baris kosong dan badge kaca pembesar berisi tanda tanya: data tidak ditemukan / link salah.",
    tags: ["tidak ditemukan", "not found", "404", "kosong", "hilang", "dihapus", "link salah", "cari", "search", "error"],
    usedIn: ["Detail split bill: state Split bill tidak ditemukan"],
    addedOn: "2026-12-28",
    render: (c) => <BillNotFoundSpot className={c} />,
  },
];

const ID_PATTERN = /^sb-(mini|spot)-[a-z0-9]+(-[a-z0-9]+)*$/;

/** Throws on a malformed, mismatched or duplicate id/name/component. */
export function validateRegistry(entries: IconEntry[] = ICONS) {
  const seen = { id: new Set<string>(), name: new Set<string>(), component: new Set<string>() };
  for (const e of entries) {
    if (!ID_PATTERN.test(e.id)) throw new Error(`Bad icon id "${e.id}": use sb-<mini|spot>-<subject>[-<variant>]`);
    if (!e.id.startsWith(`sb-${e.tier}-`)) throw new Error(`Icon id "${e.id}" does not match tier "${e.tier}"`);
    for (const key of ["id", "name", "component"] as const) {
      const value = e[key].toLowerCase();
      if (seen[key].has(value)) throw new Error(`Duplicate icon ${key}: "${e[key]}"`);
      seen[key].add(value);
    }
  }
}
