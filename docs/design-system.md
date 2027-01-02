# SplitBill Design System

Referensi visual dan komponen SplitBill, disusun dari kode per Januari 2027. Untuk desainer dan developer yang membuat atau mengubah halaman aplikasi.

Ada dua dokumen, dengan tugas berbeda:

| Dokumen | Menjawab |
|---|---|
| **Dokumen ini** | Ada token dan komponen apa saja, berapa ukurannya, apa variasinya |
| [DESIGN.md](../DESIGN.md) | Bagaimana menyusunnya jadi halaman: kerangka, aturan bahasa, checklist polish |

Kalau keduanya berbeda soal aturan pemakaian, ikuti `DESIGN.md`. Kalau nilai di sini berbeda dengan kode, ikuti kode, lalu perbaiki dokumen ini.

**Isi:** [Karakter](#1-karakter) · [Warna](#2-warna) · [Tipografi](#3-tipografi) · [Ruang dan bentuk](#4-ruang-dan-bentuk) · [Motion](#5-motion) · [Ikon dan ilustrasi](#6-ikon-dan-ilustrasi) · [Komponen dasar](#7-komponen-dasar) · [Komponen produk](#8-komponen-produk) · [Pola](#9-pola) · [Status komponen](#10-status-komponen) · [Yang belum beres](#11-yang-belum-beres)

---

## 1. Karakter

SplitBill dipakai sambil berdiri di kasir atau sesudah makan bareng, hampir selalu di HP. Karena itu desainnya:

- **Datar.** Section putih di atas abu-abu, tanpa glow, blur, atau bayangan berwarna.
- **Terasa seperti aplikasi.** Di HP, section selebar layar. Mulai 640px, section yang sama menjadi kartu.
- **Angka lebih dulu.** Nominal paling besar dan paling kontras di layar.
- **Satu arah.** Satu tombol biru per layar. Tombol lain lebih pelan.
- **Santai.** Bahasa sehari-hari, ikon berwarna, dan ilustrasi di saat kosong atau gagal.

---

## 2. Warna

Sumber: [globals.css](../src/app/globals.css). Semua token tersedia sebagai class Tailwind, misalnya `bg-primary` dan `text-muted-foreground`.

### Token

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `primary` | `#479FEA` | Tombol utama, header, angka utama, pilihan aktif |
| `primary-foreground` | `#FFFFFF` | Teks di atas `primary` |
| `background` | `#F8F9FD` | Latar halaman |
| `foreground` | `#2D2D3E` | Teks utama |
| `muted-foreground` | `#64748B` | Teks pendukung |
| `card` | `#FFFFFF` | Kartu dan section |
| `border` | `#DCEAFC` | Border bawaan `Card` |
| `accent` | `#F8FAFF` | Hover tombol `ghost` |
| `secondary` | `#E0F2FE` | Jarang dipakai. Tombol `secondary` memakai `primary/10` |
| `destructive` | `#EF4444` | Hapus, gagal, harus bayar |
| `success` | `#10B981` | Isian status berhasil |
| `warning` | `#F59E0B` | Jarang dipakai. Peringatan memakai skala `amber` |
| `premium` | `#7C3AED` | Hanya di ajakan blog. VIP memakai emas |

### Netral dan status dari skala Tailwind

| Peran | Class |
|---|---|
| Latar di sela section (HP), track segmented | `bg-slate-100` |
| Isian netral: tile, kaki kotak, hover baris | `bg-slate-50` |
| Border kotak isi | `border-slate-200/80` |
| Garis di dalam section | `border-slate-100`, `divide-slate-100` |
| Peringatan | `bg-amber-100/70`, garis kiri `bg-amber-400`, teks `text-amber-900` |
| Badge belum selesai | `bg-amber-200/80 text-amber-800` |
| Badge selesai | `bg-slate-100 text-slate-600` |
| Uang masuk, tersalin | `text-emerald-600`, `bg-emerald-50` |

### Gradient

| Nama | Nilai | Dipakai untuk |
|---|---|---|
| Kotak sorotan | `from-primary to-blue-600`, ke kanan bawah | Instruksi transfer, maksimal satu per halaman |
| Latar halaman detail | `from-primary via-primary/50 to-transparent`, tinggi 256px | Di belakang kartu ringkasan |
| `bg-gradient-gold` | `#F6E27A → #F1C40F → #D4AF37` | Hanya VIP, seperti cincin avatar |
| `bg-gradient-brand` | `#7DD3FC → #479FEA` | Halaman lama. Jangan untuk komponen baru |

### Kontras

Rasio terhadap latarnya. WCAG AA meminta 4,5 untuk teks biasa dan 3 untuk teks besar.

| Pasangan | Rasio | Lolos AA |
|---|---|---|
| `foreground` di atas putih | 13,49 | Ya |
| `premium` dengan teks putih | 5,70 | Ya |
| `muted-foreground` di atas putih | 4,76 | Ya |
| `muted-foreground` di atas `background` | 4,52 | Ya |
| `muted-foreground` di atas `slate-100` | 4,34 | Hanya teks besar |
| `destructive` dan putih | 3,76 | Hanya teks besar |
| `primary` dan putih | 2,83 | Tidak |
| `primary` di atas `primary/10` | 2,57 | Tidak |
| `success` dan putih | 2,54 | Tidak |

Akibatnya: teks di tombol biru selalu tebal dan minimal 14px, `text-primary` tidak dipakai untuk kalimat, dan teks hijau memakai `text-emerald-600`. Warna tidak pernah menjadi satu-satunya penanda.

---

## 3. Tipografi

Font **Inter**, dimuat lewat `next/font`. Bobot tertebal di halaman aplikasi adalah `font-bold` (700).

| Gaya | Ukuran | Bobot | Class | Contoh |
|---|---|---|---|---|
| Angka utama | 30px | 700 | `text-3xl font-bold tracking-tight text-primary tabular-nums` | Total bill |
| Judul isi | 20px | 700 | `text-xl font-bold` | Nama bill |
| Judul sheet, modal, empty | 18px | 700 | `text-lg font-bold` | "Hapus item ini?" |
| Judul section | 16px | 700 | `text-base font-bold` | "Metode pembayaran" |
| Nominal di baris | 16px | 700 | `text-base font-bold tabular-nums` | Rp 125.000 |
| Judul baris, label form | 14px | 700 | `text-sm font-bold` | "Nama acara" |
| Nama item | 14px | 600 | `text-sm font-semibold` | Nasi goreng |
| Isi | 14px | 400 | `text-sm` | Penjelasan di modal |
| Pendukung | 12px | 400 | `text-xs text-muted-foreground` | Tanggal, petunjuk |
| Badge | 11px | 700 | `text-[11px] font-bold` | "Lunas" |

- 11px adalah ukuran terkecil untuk teks yang perlu dibaca.
- Nominal selalu lewat `formatToIDR` dan memakai `tabular-nums`. Versi ringkas untuk kotak kecil: `formatCompactIDR` ("1,2 jt", "500 rb").
- Sentence case, tanpa `uppercase`.
- Input berukuran 16px di layar sampai 768px supaya iOS tidak zoom. `globals.css` mengaturnya secara global.

---

## 4. Ruang dan bentuk

### Jarak

Kelipatan 4px. Yang paling sering dipakai:

| Nilai | Class | Dipakai untuk |
|---|---|---|
| 8px | `gap-2`, `FLAT_GAP` | Antar kotak, antar section di HP |
| 12px | `gap-3`, `p-3` | Ikon ke teks, padding kotak isi, antar tombol |
| 16px | `p-4`, `px-4` | Padding section dan tepi layar |
| 24px | `space-y-6` | Antar section di desktop |

### Radius

Skalanya **berbeda dari bawaan Tailwind**, karena dihitung dari `--radius: 1rem`.

| Class | Nilai | Dipakai untuk |
|---|---|---|
| `rounded-[6px]` | 6px | Thumb segmented control |
| `rounded-[8px]` | 8px | Checkbox, thumbnail 48px |
| `rounded-xs` | 10px | Belum punya peran tetap |
| `rounded-sm` | 12px | Tombol, input, `Card`, modal, sheet |
| `rounded-md` | 14px | Kotak isi di dalam section |
| `rounded-lg` | 16px | Tidak dipakai di halaman baru |
| `rounded-xl` | 24px | Kartu dompet |
| `rounded-full` | | Pill, chip, avatar, tombol ikon |

### Ukuran kontrol

| Tinggi | Dipakai untuk |
|---|---|
| 56px (`h-14`) | Tombol utama di footer wizard |
| 48px (`h-12`) | Tombol di section, sheet, dan modal. Juga `Input` |
| 44px (`h-11`) | Tombol ikon di sheet. Area sentuh minimal untuk semua kontrol |
| 40px (`h-10`) | Pilihan segmented, pill "Salin" |
| 32px (`h-8`) | Pill aksi kecil dan chip. Area sentuhnya diperluas dengan `after:` |

### Elevasi

| Lapisan | Gaya |
|---|---|
| Section di HP | Tanpa border dan bayangan |
| `Card` | `border-border` dan `shadow-soft`, yang hampir tidak terlihat |
| Melayang di atas konten | `shadow-[0_10px_30px_rgba(15,23,42,0.14)]` |
| Modal dan sheet | Tanpa bayangan, di atas latar gelap `bg-black/50` |

`shadow-glow` masih ada di `globals.css`, tetapi tidak untuk komponen baru.

### Urutan lapisan

| `z-index` | Isi |
|---|---|
| 45 | Tombol chat mengambang, ajakan review |
| 50 | Header, footer tombol sticky |
| 51 | Ruang chat |
| 60 | Penampil foto struk |
| 100 | `BottomSheet` |
| 110 | Pilihan nama teman, yang harus muncul di atas sheet |
| 999 | `ConfirmationModal`, `InfoModal` |

### Breakpoint

| Lebar | Yang berubah |
|---|---|
| di bawah 640px | Section flat selebar layar |
| 640px (`sm`) | Section menjadi kartu, isi maksimal 600px |
| 1024px (`lg`) | Bottom nav menjadi sidebar, `BottomSheet` menjadi modal di tengah |

---

## 5. Motion

| Gerakan | Durasi | Cara |
|---|---|---|
| Warna dan tekan (`active:scale-95`) | 150ms | `transition-*` |
| Sheet naik dari bawah | 300ms, ease-out | framer-motion |
| Sheet di desktop | 200ms, skala 0,96 ke 1 | framer-motion |
| Modal muncul | 350ms | `animate-pop-in` |
| Judul hero masuk | 550ms | `animate-fade-up` |
| Thumb segmented | Spring, stiffness 500, damping 38 | framer-motion |
| Skeleton | Berulang | `animate-pulse` |

- Semua gerakan dimatikan atau disederhanakan saat `prefers-reduced-motion` aktif.
- Getaran lewat `haptic()`: `light` untuk memilih, `medium` untuk maju, `error` saat tertahan. Tidak berfungsi di iOS.
- `animate-in`, `fade-in`, dan `slide-in-from-*` tidak berefek karena plugin-nya tidak terpasang.

---

## 6. Ikon dan ilustrasi

Semua terdaftar di [registry.tsx](../src/components/illustrations/registry.tsx). Cari di sana sebelum menggambar yang baru.

| Jenis | Ukuran | Gaya | Dipakai untuk |
|---|---|---|---|
| Mini ikon | 20–40px | Bentuk solid bergradient, detail putih, tanpa outline | Benda atau fitur |
| Spot | 48–128px | Outline `#3B4A5E` 2,5px, aksen biru brand | Kosong, gagal, proses |
| Lucide | 12–20px | Garis | Aksi di dalam tombol |

### Hue mini ikon

| Hue | Gradient | Arti |
|---|---|---|
| `blue` | `#8CC8F7 → #3B8FE0` | Umum, transfer, menu aktif |
| `amber` | `#FFD37A → #F59E0B` | Teman, service, nanti |
| `green` | `#6EE7B7 → #0EA371` | Selesai, diskon, bagikan |
| `violet` | `#C4B5FD → #7C4DFF` | AI, lainnya |
| `rose` | `#FDA4AF → #E11D48` | Hapus |
| `slate` | `#D3DBE5 → #9AA8BA` | Tidak aktif |
| `royal` | `#5F72FF → #3326C9` | Bingkai lencana VIP |
| `gold` | `#FFF3A3 → #FFB300` | Isi lencana VIP |

### Daftar mini ikon

Semuanya dari [MiniIcons.tsx](../src/components/illustrations/icons/MiniIcons.tsx), dengan akhiran `MiniIcon` (misalnya `TaxMiniIcon`).

| Kelompok | Nama |
|---|---|
| Biaya | `Tax`, `Service`, `Discount`, `OtherCost` |
| Bill | `ScanAi`, `ManualInput`, `ReceiptItems`, `SplitLater`, `Transfer`, `PaymentStatus` |
| Akun | `Friends`, `Wallet`, `Email`, `CloudSave`, `Order`, `Lock`, `Vip` |
| Aksi | `Share`, `Copy`, `Trash`, `Check`, `Help` |
| Tabungan | `Goal` |
| Ajakan | `Gift`, `Star`, `Heart`, `AllFeatures` |
| Navigasi | `NavHome`, `NavSplitBill`, `NavInvoice`, `NavActivity`, `NavScan` |

### Daftar spot

| Kelompok | Komponen |
|---|---|
| Kosong atau mulai | `EmptyReceiptSpot`, `EmptyWalletSpot`, `ReceiptPocketSpot`, `NewInvoiceSpot`, `NewGoalSpot` |
| Scan | `ScanReceiptSpot`, `ScanLockedSpot`, `ScanUnreadableSpot`, `ScanOfflineSpot` |
| Masalah | `BillNotFoundSpot`, `ReceiptMismatchSpot` |
| Verifikasi email | `EmailPendingSpot`, `EmailVerifiedSpot`, `EmailInvalidSpot`, `EmailOfflineSpot` |
| Masukan | `RatingSpot` |

---

## 7. Komponen dasar

### Button

[Button.tsx](../src/components/ui/Button.tsx)

| `variant` | Tampilan | Kapan |
|---|---|---|
| `default` | Biru, teks putih | Aksi utama, satu per layar |
| `outline` | Border tipis | Alternatif di samping tombol utama. Tambahkan `border-slate-200 shadow-none` |
| `secondary` | Biru 10%, teks biru | Aksi kecil di dalam baris |
| `ghost` | Tanpa latar | Aksi ringan, tombol ikon |
| `destructive` | Merah | Konfirmasi hapus |
| `link` | Teks biru | Jarang dipakai |

| `size` | Tinggi |
|---|---|
| `sm` | 36px |
| `icon` | 40 × 40px |
| `default` | 44px |
| `lg` | 48px |

Di halaman aplikasi tingginya biasanya ditulis langsung: `h-12`, atau `h-14` untuk footer wizard.

**Loading sudah otomatis.** Spinner muncul setelah 150ms, dan ketukan berulang diabaikan.

```tsx
<Button onClick={save} loadingText="Menyimpan...">Simpan</Button>  {/* save mengembalikan promise */}
<Button href="/member/invoice">Lihat invoice</Button>              {/* sampai halamannya terbuka */}
<Button type="submit" loading={isSubmitting}>Kirim ulasan</Button>  {/* proses dari tempat lain */}
```

### Form

| Komponen | Catatan |
|---|---|
| [Field](../src/components/ui/Field.tsx) | Label, `hint`, dan `error`. Label "(opsional)" lewat `optional`. Input-nya diberi `fieldErrorProps(id, error)` |
| [Input](../src/components/ui/Input.tsx) | Tinggi 48px. Saat error, tambahkan `border-destructive` |
| [CurrencyInput](../src/components/ui/CurrencyInput.tsx) | Nilainya angka, tampilannya "Rp 50.000". Isi `inputMode="numeric"` sendiri |
| [DatePicker](../src/components/ui/DatePicker.tsx) | Pengganti `<input type="date">`. Pemicu setinggi `Input`, kalender di `BottomSheet`, nilai `YYYY-MM-DD`. Ada `min`, `max`, `presets`, dan `clearable` untuk field opsional |
| [Checkbox](../src/components/ui/Checkbox.tsx) | 24px. Bungkus dengan `<label>` supaya seluruh baris bisa ditekan |
| [SegmentedControl](../src/components/ui/SegmentedControl.tsx) | 2–3 pilihan tampilan. Bisa digeser dengan panah keyboard |
| [StarRating](../src/components/review/StarRating.tsx) | Lima bintang dengan kata, dari "Kecewa" sampai "Suka banget". Taruh di dalam `fieldset` |
| [RichTextEditor](../src/components/ui/RichTextEditor.tsx), [RichText](../src/components/ui/RichText.tsx) | Mengisi dan menampilkan teks berformat |

```tsx
<Field id="title" label="Nama acara" error={error}>
  <Input id="title" placeholder="Contoh: Liburan Bali" {...fieldErrorProps("title", error)} />
</Field>
```

### Section dan kartu

| Komponen | Catatan |
|---|---|
| [SectionCard](../src/components/ui/SectionCard.tsx) | Wadah utama. Menjadi section selebar layar di HP kalau berada di dalam `FlatSectionsProvider` |
| [Card](../src/components/ui/Card.tsx) | Kartu yang tetap menjadi kartu di HP, seperti ringkasan di halaman detail |
| [SectionHeader](../src/components/ui/SectionHeader.tsx) | Judul setinggi 52px untuk daftar yang isinya sampai ke tepi, dengan pill "Lihat semua" |
| [SectionNavRow](../src/components/ui/SectionNavRow.tsx) | Satu section berisi satu link: ikon 36px, judul, penjelasan, chevron |
| [SectionMessage](../src/components/ui/SectionMessage.tsx) | Kosong atau gagal di dalam section, dengan ilustrasi 96px |

Konstanta pendamping di `SectionCard.tsx`: `FLAT_BACKDROP` (latar abu-abu), `FLAT_GAP` (celah 8px), `FLAT_BLOCK` (untuk blok yang bukan kartu), dan `MEMBER_PANEL_BLEED` (elemen terluar panel member).

### Lapisan di atas halaman

| Komponen | Kapan | Cara menutup |
|---|---|---|
| [BottomSheet](../src/components/ui/BottomSheet.tsx) | Form atau pilihan tambahan | Silang atau panah, tarik ke bawah, ketuk di luar, Escape |
| [ConfirmationModal](../src/components/ui/ConfirmationModal.tsx) | Keputusan ya atau batal. `tone="danger"` untuk menghapus | Batal, ketuk di luar, Escape. Terkunci selama `isLoading` |
| [InfoModal](../src/components/ui/InfoModal.tsx) | Penjelasan tanpa pilihan | "Oke", ketuk di luar, Escape |
| Toast (`sonner`) | Hasil aksi kecil yang belum terlihat di layar | Hilang sendiri, atau silang |

`BottomSheet` memakai `title`, `description`, `footer`, `onBack` untuk sheet beberapa langkah, `headerAction` untuk tombol seperti hapus, dan `fullScreen` untuk form panjang. Jarak aman di bagian bawah sudah diatur di dalamnya. Lebar modal kecil maksimal 320px.

### Umpan balik

| Komponen | Catatan |
|---|---|
| [NoticeBanner](../src/components/ui/NoticeBanner.tsx) | Peringatan amber dengan garis kiri dan satu aksi |
| [Spinner](../src/components/ui/Spinner.tsx) | Hanya untuk kontrol yang bukan `Button` |
| [PageSkeletons](../src/components/ui/PageSkeletons.tsx) | Skeleton satu halaman penuh, dengan posisi sama seperti konten aslinya |
| [DraftProgress](../src/components/ui/DraftProgress.tsx) | Petunjuk berikutnya, "2 dari 4 beres", dan bar |
| [Badge](../src/components/ui/Badge.tsx) | Label umum. Untuk status, pakai gaya 11px di [InvoiceStatusBadge](../src/components/history/InvoiceStatusBadge.tsx) |

---

## 8. Komponen produk

### Navigasi

| Komponen | Catatan |
|---|---|
| [Header](../src/components/layout/Header.tsx) | Biru. Berisi logo dan avatar, atau judul dengan tombol kembali |
| [Footer](../src/components/layout/Footer.tsx) | Bottom nav di HP |
| [MemberSidebarNav](../src/components/member/MemberSidebarNav.tsx), [MemberSidebar](../src/components/layout/MemberSidebar.tsx) | Pengganti bottom nav mulai 1024px |
| [PanelBackButton](../src/components/ui/PanelBackButton.tsx) | "Kembali" di halaman turunan member. `iconOnly` untuk di atas hero berwarna |
| [StepperV2](../src/components/splitbill/StepperV2.tsx) | Langkah wizard: sebelumnya, sekarang, berikutnya |

### Orang

| Komponen | Catatan |
|---|---|
| [PersonChip](../src/components/splitbill/PersonChip.tsx) | Pilih orang di baris. `payer` hijau, `who` biru |
| [PersonSelector](../src/components/splitbill/PersonSelector.tsx) | Pilih orang di form, avatar 32px atau 40px |
| [ParticipantsFormCard](../src/components/splitbill/ParticipantsFormCard.tsx) | Tambah peserta |

Avatar selalu dari `getFriendAvatarUrl(nama)`, jadi orang yang sama punya wajah yang sama di mana pun.

### Uang dan daftar

| Komponen | Catatan |
|---|---|
| [PaymentMethodsSection](../src/components/wallet/PaymentMethodsSection.tsx) | Daftar rekening dengan tombol salin. Satu barisnya: `PaymentMethodRow`, dengan `preview` untuk form tambah |
| [ProviderLogo](../src/components/wallet/ProviderLogo.tsx) | Logo bank atau e-wallet |
| [SplitBillListCard](../src/components/splitbill/SplitBillListCard.tsx) | Baris split bill (`variant="row"`), dengan `SplitBillRowSkeleton` |
| [InvoiceListRow](../src/components/history/InvoiceListRow.tsx) | Baris invoice, sejajar dengan baris split bill |
| [IncompleteBadge](../src/components/splitbill/IncompleteBadge.tsx) | Apa yang kurang di sebuah baris. Barisnya memakai `INCOMPLETE_ROW_CLASS` |

---

## 9. Pola

Ringkasannya saja. Kode dan aturan lengkapnya ada di `DESIGN.md`.

| Pola | Susunan | Rincian |
|---|---|---|
| Halaman alur | Header judul → stepper → section → tombol sticky, tanpa bottom nav | [Bagian 3](../DESIGN.md#3-kerangka-halaman) |
| Halaman detail | Kartu ringkasan di atas gradient → section → bottom nav | [Bagian 3](../DESIGN.md#3-kerangka-halaman) |
| Panel member | Section menempel ke header, atau diawali `PanelBackButton` | [Bagian 3](../DESIGN.md#3-kerangka-halaman) |
| Form | Label di atas, error di bawah input, tombol utama mengantar ke yang kurang | [Bagian 5](../DESIGN.md#5-form) |
| Memuat, kosong, gagal | Skeleton, ilustrasi spot, tombol jalan keluar | [Bagian 6](../DESIGN.md#6-keadaan-halaman) |
| Bahasa | "Kamu", santai, sentence case, tanpa tanda seru | [Bagian 8](../DESIGN.md#8-interaksi-motion-dan-bahasa) |

---

## 10. Status komponen

Yang tidak disebut di sini boleh dipakai.

| Komponen | Status | Ganti dengan |
|---|---|---|
| `EmptyState`, `IllustratedEmptyState` | Lama, masih dipakai di FAQ, blog, collect money, dan form circle | `SectionMessage`, atau ilustrasi spot dengan tombol |
| `TabsUnderline` | Lama, tersisa di collect money | `SegmentedControl` |
| `AddButton` | Lama, masih membawa bayangan berwarna | `Button` |
| `SuccessSection` | Dipakai di akhir split bill, tombolnya masih berbayangan biru | Tetap, bayangannya dihapus |
| `LoadingIndicator`, `InfoBanner`, `TextButton`, `FormError`, `FloatingBadge`, `TransactionCardSkeleton` | Tidak diimpor di mana pun | Bisa dihapus |

---

## 11. Yang belum beres

1. **Kontras biru brand.** Putih di atas `#479FEA` hanya 2,83:1, dan itu warna semua tombol utama. Perlu keputusan: menggelapkan `primary`, atau menerima risikonya.
2. **Mode gelap belum siap.** Token `.dark` dan `ThemeProvider` sudah ada, tetapi banyak komponen memakai `bg-white` dan `slate` langsung. Jangan diaktifkan sebelum itu diganti token.
3. **Warna belum sepenuhnya token.** Border kotak, latar sela section, dan peringatan masih ditulis sebagai `slate` dan `amber`.
4. **Gaya textarea disalin.** Kelasnya sama di form ulasan dan sheet masukan, belum menjadi komponen seperti `Input`.
5. **`z-index` belum bernama.** Angkanya tersebar di kode, dari 45 sampai 9999.
6. **Shared goals, collect money, dan ruang chat belum dipoles**, jadi jangan dijadikan acuan.

---

## Mengubah design system

- **Token baru:** tambahkan di `globals.css`, lalu di dokumen ini.
- **Komponen baru:** cari dulu di bagian 7 dan 8. Kalau memang belum ada dan dipakai di dua tempat atau lebih, taruh di `src/components/ui`, lalu catat di sini.
- **Ikon baru:** daftarkan di `registry.tsx`, lalu tambahkan ke bagian 6.
- **Mengubah komponen bersama:** cek semua halaman yang memakainya, karena perubahannya langsung berlaku di sana.
