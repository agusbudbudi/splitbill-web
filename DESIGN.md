# Design system SplitBill

Panduan gaya untuk memoles halaman lain supaya serasa satu aplikasi dengan **wizard split bill** (`/split-bill`) dan **detail split bill** (`/history/split-bill/[id]`). Dua halaman itu adalah acuannya. Dokumen ini berlaku untuk halaman aplikasi, bukan landing page, blog, atau halaman SEO.

Daftar token, ukuran, variasi komponen, dan ikon ada di [docs/design-system.md](docs/design-system.md).

Cara pakai saat memoles sebuah halaman:

1. Tentukan jenis halamannya, lalu mulai dari kerangka di [bagian 3](#3-kerangka-halaman).
2. Ganti pola lama memakai tabel di [bagian 9](#9-pola-lama-dan-penggantinya).
3. Tutup dengan checklist di [bagian 10](#10-checklist-polish).

Kalau dokumen ini berbeda dengan kode acuan, ikuti dokumen ini. Beberapa bagian kode acuan memang belum seragam, dan pilihannya dicatat di [bagian 11](#11-keputusan-saat-kode-acuan-berbeda).

---

## 1. Prinsip

1. **Di HP terasa native, di desktop tetap kartu.** Di bawah 640px, halaman adalah section putih selebar layar yang dipisah celah abu-abu, bukan kartu melayang.
2. **Satu kotak saja.** Isi section tidak dibungkus kotak lagi kalau tidak perlu. Pakai garis pemisah atau jarak dulu, baru border.
3. **Datar dan tenang.** Tanpa glow, blur dekoratif, atau bayangan berwarna. Yang menonjol adalah angka, avatar, ikon berwarna, dan satu tombol utama.
4. **Selalu ada langkah berikutnya.** Empty state, error, dan peringatan menyebut apa yang terjadi dan menyediakan tombol untuk membereskannya.
5. **Yang kurang ditunjukkan di tempatnya.** Baris yang belum lengkap diberi warna amber dan label apa yang kurang. Tombol utama mengantar ke baris itu.

---

## 2. Token

Sumber: [globals.css](src/app/globals.css). Tailwind v4, tanpa file config.

### Warna

| Peran | Class | Catatan |
|---|---|---|
| Aksi utama, angka utama | `primary` (#479FEA) | Lihat catatan kontras di bawah |
| Teks utama | `text-foreground` | |
| Teks pendukung | `text-muted-foreground` | Jangan ditambah opacity (`/60`, `/70`) untuk teks yang perlu dibaca |
| Latar di sela section (HP) | `bg-slate-100` lewat `FLAT_BACKDROP` | |
| Border kotak | `border-slate-200/80` | |
| Garis pemisah di dalam section | `border-slate-100`, `divide-slate-100` | Putus-putus: `border-dashed border-slate-200` |
| Isian netral (tile, footer kotak) | `bg-slate-50`, `bg-slate-50/70` | |
| Tombol sekunder kecil | `bg-primary/10 text-primary` | Versi lebih ringan: `bg-primary/5` |

Warna status selalu punya arti yang sama:

| Arti | Teks | Isian | Contoh |
|---|---|---|---|
| Uang masuk, potongan, berhasil | `text-emerald-600` | `bg-emerald-50`, `bg-success/10` | Akan terima, Diskon, Tersalin |
| Harus bayar, hapus, gagal | `text-destructive` | `bg-destructive/10` | Harus bayar, tombol hapus |
| Belum lengkap, belum tersimpan | `text-amber-800`, `text-amber-900` | `bg-amber-100/70`, badge `bg-amber-200/80` | Belum di-split |
| Selesai, tidak perlu apa-apa | `text-slate-600` | `bg-slate-100` | Lunas |

**Catatan kontras.** `primary` di atas putih, dan putih di atas `primary`, hanya 2,8:1. Putih di atas `success` 2,5:1. Keduanya di bawah standar WCAG AA (4,5:1, atau 3:1 untuk teks besar). Sampai warna brand diputuskan ulang:

- `text-primary` hanya untuk angka besar dan label aksi yang tebal, bukan kalimat.
- Teks putih di atas `primary` minimal `text-sm font-bold`. Kecuali kalimat pendukung di bawah judul hero: `text-sm font-medium`, putih penuh tanpa transparansi.
- Untuk teks hijau pakai `text-emerald-600` (3,8:1), bukan `text-success` (2,5:1).
- Jangan jadikan warna satu-satunya penanda. Selalu ada label atau ikon.

### Radius

Skala radius **tidak sama dengan bawaan Tailwind**. `rounded-2xl` di sini 32px, jadi jangan menyalin class dari luar begitu saja.

| Class | Ukuran | Untuk |
|---|---|---|
| `rounded-sm` | 12px | Kontrol: tombol, input, track segmented, tile pilihan, kartu panduan (onboarding), `Card`, modal, dan sheet |
| `rounded-md` | 14px | Kotak isi di dalam section: baris orang, metode bayar, kotak transfer |
| `rounded-full` | | Pill, chip, avatar, tombol ikon bulat |
| `rounded-[8px]` | 8px | Thumbnail kecil di baris daftar (48px), seperti preview struk |
| `rounded-[6px]` | 6px | Hanya thumb di dalam segmented control |

### Tipografi

Font Inter. Ukuran terkecil untuk teks yang perlu dibaca adalah 11px.

| Peran | Class |
|---|---|
| Angka terpenting di halaman (maksimal satu) | `text-3xl font-bold tracking-tight text-primary tabular-nums` |
| Judul isi (nama bill) | `text-xl font-bold text-foreground truncate` |
| Judul empty, error, atau modal | `text-lg font-bold text-foreground` |
| Nama user di profil | `text-lg font-bold text-foreground truncate` |
| Judul section, judul banner | `text-base font-bold` |
| Nominal penting di baris | `text-base font-bold tabular-nums` |
| Judul baris, label form | `text-sm font-bold` |
| Nama item di daftar | `text-sm font-semibold` |
| Nilai di baris rincian (label di kiri, nilai di kanan) | `text-sm font-medium`; hanya baris Total yang `font-bold` |
| Teks pendukung | `text-xs text-muted-foreground` |
| Badge kecil | `text-[11px] font-bold` |

- Semua nominal memakai `formatToIDR` dari [utils](src/lib/utils/index.ts) dan class `tabular-nums`.
- Paling tebal `font-bold`. `font-black` dan `font-extrabold` tidak dipakai di halaman aplikasi; yang membedakan angka penting adalah ukuran dan warnanya. Pengecualian: landing page dan gambar struk untuk dibagikan.
- Tanpa `uppercase` dan `tracking-widest`. Tulis judul dan label dengan sentence case.
- Teks dari user (nama, item) wajib `truncate` atau `break-words`, dengan `min-w-0` di induknya.

### Jarak dan ukuran

| Hal | Nilai |
|---|---|
| Lebar maksimal halaman | `max-w-[600px]` |
| Padding samping container | `px-4` (syarat supaya section flat pas ke tepi layar) |
| Jarak antar section | Desktop `space-y-6` (alur) atau `space-y-3`/`space-y-4` (detail), HP 8px lewat `FLAT_GAP` |
| Padding section | `p-4`. Kalau isinya kotak-kotak ber-border: `p-3`, dengan judul diberi `px-1` |
| Jarak antar kotak di dalam section | `gap-2` |
| Tombol utama di footer | `h-14 text-base font-bold` |
| Tombol di dalam section, sheet, modal | `h-12 font-bold` |
| Pill aksi kecil | `h-8 rounded-full px-3 text-xs font-bold` |
| Area sentuh minimal | 44px. Kalau tampilannya lebih kecil, perluas dengan `after:absolute after:-inset-[7px] after:content-['']` (elemennya `relative`) |

### Bayangan

Section dan tombol tidak memakai bayangan sendiri; cukup bawaan `SectionCard`. Bayangan hanya untuk yang benar-benar melayang di atas konten, dengan warna netral: `shadow-[0_10px_30px_rgba(15,23,42,0.14)]`.

---

## 3. Kerangka halaman

Ada tiga jenis. **Tombol sticky dan bottom nav tidak dipakai bersamaan** karena berebut tempat yang sama.

| Jenis | Contoh | Header | Bawah layar |
|---|---|---|---|
| Alur (isi lalu simpan) | Wizard split bill | Judul langkah, tombol kembali | Tombol utama sticky, tanpa bottom nav |
| Detail publik | `/history/split-bill/[id]` | Judul halaman, tombol kembali | `Footer` (bottom nav) |
| Panel member | `/member/history/split-bill/[id]` | Dari layout member | Bottom nav dari layout member |

### Navigasi di desktop

Mulai 1024px, bottom nav diganti [MemberSidebarNav](src/components/member/MemberSidebarNav.tsx) di halaman `/member`, dan bar ikon [MemberSidebar](src/components/layout/MemberSidebar.tsx) di halaman lain. Aturannya sama dengan bottom nav: mini ikon `Nav…`, `blue` untuk menu aktif dan `slate` untuk yang lain. Menu aktif berlatar `bg-primary/10`, dengan label tetap `text-foreground`. Jumlah total ditulis abu-abu, bukan badge biru, supaya tidak dikira notifikasi.

### Section flat di HP

Dasarnya [SectionCard.tsx](src/components/ui/SectionCard.tsx). Di dalam `FlatSectionsProvider`, `SectionCard` melebar ke tepi layar di bawah 640px dan tetap menjadi kartu di atasnya.

```tsx
<div className={cn("relative w-full max-w-[600px] flex-1 flex flex-col", FLAT_BACKDROP)}>
  <main className="w-full px-4 pt-4 max-sm:pt-0 pb-8">
    <FlatSectionsProvider>
      <div className={cn("space-y-6", FLAT_GAP)}>
        <SectionCard className="p-4">…</SectionCard>
        <SectionCard className="p-4">…</SectionCard>
      </div>
    </FlatSectionsProvider>
  </main>
</div>
```

Yang sering salah:

- `SectionCard` di luar provider menjadi kartu biasa. `FLAT_GAP` dan `FLAT_BLOCK` **tidak** membaca provider. Di komponen yang juga dipakai di tempat lain, tulis `flat && FLAT_GAP` dengan `const flat = useFlatSections()`.
- Mengganti latar `SectionCard` harus menyertakan versi HP, misalnya `bg-amber-100/70 max-sm:bg-amber-100/70`. Tanpa itu, di HP latarnya tetap putih.
- Daftar yang tiap barisnya punya banyak kontrol: tiap baris menjadi section sendiri (lihat [ExpenseList.tsx](src/components/splitbill/ExpenseList.tsx)). Daftar yang hanya dibaca: satu section dengan `divide-y divide-slate-100`.

### Footer tombol sticky (halaman alur)

```tsx
<div className="sticky bottom-0 z-50 mt-auto flex w-full justify-center">
  <div className="w-full max-w-[600px] bg-background px-4 pb-4 pb-safe max-sm:border-t max-sm:border-slate-200/70 max-sm:bg-white max-sm:pt-3">
    <Button className="h-14 w-full text-base font-bold">Lanjut ke detail</Button>
  </div>
</div>
```

- Label tombol mengikuti keadaan: `Tambah 2 orang lagi`, `Atur 3 item lagi`, `Lanjut ke detail`.
- Kalau data belum lengkap, tombol tetap bisa ditekan dan mengantar ke baris pertama yang kurang dengan [revealRow](src/lib/utils/revealRow.ts). Nonaktifkan hanya kalau memang belum ada apa-apa untuk diproses.
- Ringkasan singkat (jumlah item dan total) boleh ditaruh tepat di atas tombol.

### Halaman detail

Kartu ringkasan pertama melayang di atas gradient biru, sisanya section flat.

```tsx
<div className={cn("relative w-full flex-1 flex flex-col", FLAT_BACKDROP)}>
  <div className="absolute inset-x-0 top-0 z-0 h-64 bg-gradient-to-b from-primary via-primary/50 to-transparent pointer-events-none" />
  <main className="relative z-10 px-3 pt-3 pb-8 max-sm:px-4">
    <FlatSectionsProvider>
      <div className={cn("space-y-3", FLAT_GAP)}>
        <Card className="p-4">{/* ringkasan: melayang, jadi Card, bukan SectionCard */}</Card>
        <SectionCard className="p-3">…</SectionCard>
      </div>
    </FlatSectionsProvider>
  </main>
</div>
```

Urutan isi: ringkasan dan angka utama → apa yang harus dilakukan → rincian → bagikan → aksi lanjutan → ajakan memakai lagi.

### Panel member

Layout member sudah memberi header, `px-4 py-4`, dan bottom nav. Supaya latar abu-abunya sampai ke tepi layar, beri `MEMBER_PANEL_BLEED` dari `SectionCard.tsx` di elemen terluar panel. Kalau section pertama harus menempel ke header, tambahkan `max-sm:pt-0`. Contoh: [SplitBillPanel.tsx](src/components/member/SplitBillPanel.tsx).

Home member memakai pola yang sama, ditambah [HomeHero](src/components/home/HomeHero.tsx) di atasnya: sapaan, strip ringkasan putih, dan satu kartu utama di atas latar biru. `HomeHero` harus di luar `FlatSectionsProvider` supaya kartunya tetap kartu. Banner berwarna (level, promo) langsung di atas latar abu, tanpa `SectionCard` putih: `rounded-md` dan `max-sm:!my-3`. Kalau gambarnya menyembul dari tepi atas, seperti [MyLevelCard](src/components/profile/MyLevelCard.tsx), cukup sekitar 6px, dengan jarak atas `!mt-4`.

Elemen mengambang menempel di tepi layar dan tidak boleh menutupi nominal. Di HP lebarnya maksimal 44px, selebar kolom panah di baris daftar. Contoh: [ChatAgentFAB](src/components/splitbill/chat/ChatAgentFAB.tsx).

---

## 4. Komponen

### Pakai yang sudah ada

| Kebutuhan | Komponen |
|---|---|
| Section | [SectionCard](src/components/ui/SectionCard.tsx) |
| Tombol | [Button](src/components/ui/Button.tsx): `default` untuk aksi utama, `outline` untuk alternatif, `ghost` untuk aksi ringan |
| Input | [Input](src/components/ui/Input.tsx), [CurrencyInput](src/components/ui/CurrencyInput.tsx) |
| Tanggal | [DatePicker](src/components/ui/DatePicker.tsx). Jangan pakai `<input type="date">` bawaan browser |
| Centang satu pilihan | [Checkbox](src/components/ui/Checkbox.tsx), dibungkus `<label>` supaya seluruh barisnya bisa ditekan |
| Rating bintang | [StarRating](src/components/review/StarRating.tsx), di dalam `fieldset` |
| Pilih 1 dari 2–3 tampilan | [SegmentedControl](src/components/ui/SegmentedControl.tsx) |
| Form atau pilihan tambahan | [BottomSheet](src/components/ui/BottomSheet.tsx) (menjadi modal mulai 1024px) |
| Konfirmasi | [ConfirmationModal](src/components/ui/ConfirmationModal.tsx): judul berupa pertanyaan, satu kalimat akibatnya, dua tombol, tanpa ikon. Hapus memakai `tone="danger"` |
| Penjelasan tanpa pilihan | [InfoModal](src/components/ui/InfoModal.tsx) |
| Peringatan dengan satu aksi | [NoticeBanner](src/components/ui/NoticeBanner.tsx) |
| Pilih orang di baris daftar | [PersonChip](src/components/splitbill/PersonChip.tsx): hijau untuk pembayar, biru untuk yang ikut split |
| Pilih orang di form | [PersonSelector](src/components/splitbill/PersonSelector.tsx) |
| Tambah peserta | [ParticipantsFormCard](src/components/splitbill/ParticipantsFormCard.tsx) |
| Daftar rekening atau e-wallet dengan tombol salin | [PaymentMethodsSection](src/components/wallet/PaymentMethodsSection.tsx) |
| Logo bank atau e-wallet | [ProviderLogo](src/components/wallet/ProviderLogo.tsx) |
| Teks berformat | [RichTextEditor](src/components/ui/RichTextEditor.tsx) untuk mengisi, [RichText](src/components/ui/RichText.tsx) untuk menampilkan |
| Avatar | `getFriendAvatarUrl(nama, ukuran)`. Jangan membuat URL DiceBear sendiri |

### Tombol

- Satu tombol `default` per layar atau sheet. Sisanya `outline` atau `ghost`.
- `outline` di samping tombol utama: tambahkan `border-slate-200 shadow-none`.
- Dua tombol berdampingan: `grid grid-cols-2 gap-3`, tombol utama di kanan. Kalau ditumpuk, tombol utama di atas.
- Saat memproses, tombol dinonaktifkan dan menampilkan spinner dengan kata kerja: `Menyimpan...`, `Menghitung...`. Spinner diurus `Button` dan menggantikan ikon tombolnya, jadi jangan pasang `Loader2` sendiri:
  - `onClick` yang mengembalikan promise: spinner muncul sendiri sampai selesai. Cukup isi `loadingText` kalau labelnya berubah.
  - Pindah halaman: pakai `href`, bukan `onClick={() => router.push(...)}`. Spinner muncul sampai halamannya terbuka.
  - Proses yang dimulai dari tempat lain (submit form, modal konfirmasi): isi `loading`.
  - Bukan `Button` (baris, tombol ikon di header): pakai [Spinner](src/components/ui/Spinner.tsx).

### Judul section

```tsx
<div className="space-y-0.5 px-1">
  <h2 className="text-base font-bold text-foreground">Bagikan ke teman</h2>
  <p className="text-xs text-muted-foreground">Kirim gambar rincian atau link-nya ke grup.</p>
</div>
```

Untuk section yang isinya sampai ke tepi (daftar, slider), pakai [SectionHeader](src/components/ui/SectionHeader.tsx) dengan `href` untuk pill "Lihat semua".

Jumlah isi ditaruh di kanan judul: `text-xs font-semibold text-muted-foreground` → "5 item". Kalimat penjelas hanya ditulis kalau judulnya belum cukup.

### Baris navigasi atau pilihan

Mini ikon, judul, penjelasan, chevron. Dipakai di [MonitorStatusButton](src/components/splitbill/MonitorStatusButton.tsx) dan [ScanChoiceBottomSheet](src/components/splitbill/ScanChoiceBottomSheet.tsx).

```tsx
<button type="button" className="flex w-full cursor-pointer items-center gap-3 p-4 text-left transition-colors hover:bg-slate-50 active:bg-slate-100">
  <PaymentStatusMiniIcon className="h-9 w-9" hue="green" />
  <span className="min-w-0 flex-1">
    <span className="block text-sm font-bold text-foreground">Pantau status bayar</span>
    <span className="block text-xs text-muted-foreground">Tandai siapa aja yang udah transfer</span>
  </span>
  <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
</button>
```

Kalau berdiri sendiri sebagai section dan berupa link, pakai [SectionNavRow](src/components/ui/SectionNavRow.tsx).

Halaman yang dibuka dari halaman lain (misalnya Pesanan saya dari Profil) pakai [PanelBackButton](src/components/ui/PanelBackButton.tsx) di atas section pertama. Isi `fallbackHref` dengan halaman induknya, untuk yang masuk langsung lewat link.

### Kotak isi

Untuk satu entitas yang utuh (orang, rekening): `rounded-md border border-slate-200/80 bg-white`, isi `p-3`. Kaki kotak untuk angka pendukung: `grid grid-cols-2 border-t border-slate-100 bg-slate-50/70`. Kalau bisa dibuka-tutup, seluruh kepala kotak menjadi tombol dengan `aria-expanded` dan chevron yang berputar.

### Kotak sorotan

Gradient `bg-gradient-to-br from-primary to-blue-600` dengan kotak putih di dalamnya. Khusus untuk hal terpenting yang harus dilakukan user, seperti instruksi transfer. Maksimal satu per halaman.

### Chip pilihan

`h-8 shrink-0 rounded-full border px-3.5 text-xs font-semibold`. Terpilih: `border-primary bg-primary text-white`. Tidak terpilih: `border-slate-200 bg-white text-foreground`. Di HP, deretan chip digeser ke samping sampai tepi layar: `-mx-4 px-4 overflow-x-auto scrollbar-hide`, lalu `sm:flex-wrap`.

Kalau pilihannya menjadi isi utama satu langkah wizard, pakai tile: `grid grid-cols-3 gap-2`, tiap tile `min-h-24 rounded-sm border` dengan emoji di atas label `text-xs font-semibold`. Terpilih: `border-primary bg-primary/10`. Tidak terpilih: `border-transparent bg-slate-50`. Contoh: langkah 1 [wizard Split Later](src/app/split-later/new/NewSplitLaterClientPage.tsx).

### Salin

Setelah ditekan, tombolnya sendiri berubah menjadi "Tersalin" dengan ikon centang dan warna emerald. Beri lebar tetap (`w-[5.5rem]`) supaya tata letak tidak bergeser.

### Banner

| Banner | Kapan | Gaya |
|---|---|---|
| Peringatan | Ada yang harus dibereskan | `NoticeBanner`: amber, garis kiri, satu tombol pill |
| Info status | Perlu diketahui, tanpa tombol | Strip gradient lembut menempel di tepi section atau footer: [SecureDraftBanner](src/components/splitbill/SecureDraftBanner.tsx), [SaveToShareBanner](src/components/splitbill/SaveToShareBanner.tsx) |
| Ajakan | Akhir halaman | [SplitBillAgainBanner](src/components/splitbill/SplitBillAgainBanner.tsx). Maksimal satu |

### Daftar split bill dan invoice

[SplitBillListCard](src/components/splitbill/SplitBillListCard.tsx): `variant="row"` untuk daftar di dalam satu section (`divide-y divide-slate-100`), dengan `SplitBillRowSkeleton` saat memuat. `variant="card"` untuk halaman yang belum memakai section flat.

Untuk invoice pakai [InvoiceListRow](src/components/history/InvoiceListRow.tsx), yang ukurannya sama dan menambah badge status. Baris jenis baru memakai `LIST_ROW_LINK_CLASS` dan `LIST_ROW_TILE_CLASS` dari `SplitBillListCard.tsx` supaya kolomnya tetap sejajar.

### Kartu draft yang belum selesai

Kalau ada draft, kartu ini menggantikan kartu "mulai baru" di posisi yang sama: badge amber "Belum selesai", nama, total sementara, [DraftProgress](src/components/ui/DraftProgress.tsx), dan satu tombol yang mengantar ke langkah pertama yang masih kurang. Contoh: [OngoingSplitBillCard](src/components/home/OngoingSplitBillCard.tsx), [OngoingInvoiceCard](src/app/invoice/components/OngoingInvoiceCard.tsx). Aksi lain yang bakal menghapus draft harus minta konfirmasi dulu.

### Tab dan filter di atas daftar

Contoh: [HistoryTab.tsx](src/components/wallet/HistoryTab.tsx).

- Satu section berisi `SegmentedControl` (`p-0 flex-1`) dan tombol filter `h-12 w-12` di kanannya. Kalau filter aktif, tombolnya biru dengan titik, dan `aria-label`-nya menyebut "sedang aktif".
- Ringkasan filter ditulis di bawah judul daftar ("1 dari 3 · 1 Des 2026 - 25 Des 2026"), dengan pill "Hapus filter" di kanan. Tidak perlu kotak sendiri.
- Hasil filter yang kosong dibedakan dari daftar yang memang masih kosong.

---

## 5. Form

- Label, petunjuk, dan error satu kolom memakai [Field](src/components/ui/Field.tsx). Label selalu terlihat di atas input: `text-sm font-bold px-1`, terhubung lewat `htmlFor`. Placeholder berisi contoh ("Contoh: Makan siang tim"), bukan pengganti label.
- Yang ditandai adalah field opsional: `(opsional)` dengan `text-xs font-normal text-muted-foreground`.
- Input nominal: `inputMode="numeric"`, terformat saat diketik, `font-bold`.
- Isi `enterKeyHint` dan `autoComplete="off"`. Enter pindah ke field berikutnya atau mengirim form.
- Font input di HP 16px supaya iOS tidak zoom. `Input` sudah mengaturnya.
- Saran ditawarkan sebagai tombol. Jangan mengubah teks yang sedang diketik user.
- Form tambahan dibuka di `BottomSheet`, bukan disisipkan di tengah halaman. Tombol simpan ada di `footer` sheet.
- Kepala `BottomSheet` punya satu jalan keluar: silang di kanan (bawaan), atau panah kembali di kiri untuk sheet layar penuh, sheet beberapa langkah (`onBack`), dan sheet dengan `headerAction`. Penjelasan satu baris diisi lewat `description`. Sheet juga tertutup dengan tarikan ke bawah, ketukan di luar, dan Escape. Jarak aman di bawah sudah diurus sheet, jadi isinya jangan diberi `pb-safe` lagi.
- Isi default yang paling masuk akal, misalnya biaya tambahan langsung dibagi ke semua orang.

---

## 6. Keadaan halaman

### Loading

Skeleton yang bentuknya sama dengan konten aslinya dan dibangun dari `SectionCard` yang sama, supaya tidak meloncat saat data datang. Contoh: [BillSummarySkeleton.tsx](src/components/splitbill/BillSummarySkeleton.tsx).

- Balok: `rounded-full bg-slate-200/80 animate-pulse motion-reduce:animate-none`.
- Beri `aria-busy="true"` dan `aria-label`.
- Satu halaman penuh (cek login, `Suspense`): pakai [PageSkeletons](src/components/ui/PageSkeletons.tsx). `ProtectedRoute` wajib diberi `fallback`. Halaman member baru didaftarkan di `MemberPageSkeleton`, dengan posisi awal yang sama seperti aslinya: menempel ke header di mobile, atau diawali `PanelBackButton`. Judul halaman yang sudah diketahui langsung ditulis, bukan dibuat balok.
- `LoadingIndicator` tidak dipakai lagi di halaman aplikasi.

### Kosong

```tsx
<SectionCard className="flex flex-col items-center gap-1.5 px-6 py-8 text-center">
  <EmptyReceiptSpot className="mb-1 h-24 w-24" />
  <p className="text-sm font-bold text-foreground">Belum ada item</p>
  <p className="max-w-[260px] text-xs text-muted-foreground">Item yang kamu scan atau tambah bakal muncul di sini.</p>
</SectionCard>
```

Kalau kosong atau gagalnya di dalam section yang sudah punya judul, pakai [SectionMessage](src/components/ui/SectionMessage.tsx).

Tambahkan tombol `outline` kalau langkah berikutnya tidak terlihat di layar yang sama.

### Gagal dan tidak ditemukan

Bedakan keduanya, karena jalan keluarnya berbeda.

| Keadaan | Judul | Tombol utama |
|---|---|---|
| Gagal memuat | "Gagal memuat split bill" | Coba lagi |
| Tidak ada | "Split bill gak ketemu" | Ke riwayat atau ke beranda |

Susunan: ilustrasi spot `h-28 w-28`, judul `text-lg font-bold`, penjelasan maksimal 300px, lalu tombol bertumpuk `h-12`. Kegagalan sebuah proses ditampilkan di tempat proses itu berjalan, seperti di [ScanSessionModal.tsx](src/components/splitbill/ScanSessionModal.tsx), bukan di bagian halaman yang mungkin tidak terlihat.

### Belum lengkap

`INCOMPLETE_ROW_CLASS` untuk barisnya dan `IncompleteBadge` untuk menyebut apa yang kurang ([IncompleteBadge.tsx](src/components/splitbill/IncompleteBadge.tsx)). Kalau banyak baris kurang hal yang sama, sediakan satu tombol untuk membereskan semuanya, seperti "Bagi rata ke semua".

### Berhasil

- Aksi kecil: toast pendek. Jangan memakai toast kalau hasilnya sudah terlihat di layar.
- Akhir sebuah alur: `SuccessSection` dengan ringkasan dan langkah berikutnya.
- Confetti hanya untuk momen besar, dan dilewati kalau user memilih reduced motion.

---

## 7. Ikon dan ilustrasi

| Jenis | Ukuran | Untuk |
|---|---|---|
| Mini ikon ([MiniIcons.tsx](src/components/illustrations/icons/MiniIcons.tsx)) | 20–40px | Baris, tile, banner, tab: mewakili **benda atau fitur** |
| Spot ([spot/](src/components/illustrations/spot)) | 48–128px | Empty state, error, proses |
| Lucide | 12–20px | **Aksi** di dalam tombol: salin, edit, tutup, chevron |

- Cari dulu di [registry.tsx](src/components/illustrations/registry.tsx) sebelum menggambar. Ikon baru wajib didaftarkan di sana dengan id unik `sb-mini-…` atau `sb-spot-…`.
- Mini ikon: kanvas 24×24, bentuk solid dengan gradient dari `HUES`, detail putih, tanpa outline.
- Spot: kanvas 120×120, warna dari [tokens.ts](src/components/illustrations/spot/tokens.ts), tanpa lingkaran latar atau bayangan.
- Mini ikon berdiri sendiri. Jangan dibungkus lingkaran `bg-primary/10`, kecuali di atas latar berwarna (pakai lingkaran putih).

Hue mengikuti arti:

| Hue | Arti |
|---|---|
| `blue` | Umum, transfer, pajak, menu aktif |
| `amber` | Teman, biaya service, nanti, belum tersimpan |
| `green` | Selesai, diskon, bagikan, status bayar |
| `violet` | AI, lainnya |
| `rose` | Hapus |
| `slate` | Tidak aktif |
| `royal`, `gold` | Hanya VIP |

---

## 8. Interaksi, motion, dan bahasa

### Sentuhan

- Umpan balik tekan: `active:scale-95` untuk tombol, `active:scale-[0.99]` untuk kartu lebar, `active:bg-slate-100` untuk baris.
- [haptic()](src/lib/utils/haptics.ts): `light` untuk memilih, `medium` untuk maju atau hapus, `error` saat tertahan. iOS tidak mendukungnya, jadi jangan dijadikan satu-satunya umpan balik.

### Motion

Durasi 200–300ms, `ease-out`. Selalu hormati `prefers-reduced-motion`.

> **Class `animate-in`, `fade-in`, `slide-in-from-*`, dan `zoom-in-*` saat ini tidak berefek.** Kode acuan memakainya, tetapi plugin yang menyediakannya tidak terpasang, sehingga Tailwind tidak menghasilkan CSS-nya. Jangan mengandalkannya di kode baru sampai plugin itu dipasang.

Yang berfungsi: `framer-motion` (dengan `useReducedMotion`), `transition-*`, `animate-pulse`, `animate-spin`, serta `animate-fade-up` dan `animate-pop-in` dari `globals.css`.

### Bahasa

- Santai dan jelas, menyapa dengan "kamu": gak, udah, biar, aja. Hindari bahasa formal seperti "Mohon lengkapi" atau "Harap isi".
- Sentence case: "Metode pembayaran", bukan "Metode Pembayaran".
- Judul, tombol, dan toast tanpa emoji dan tanpa tanda seru. Emoji boleh kalau menjadi isi, misalnya di nama bill.
- Label tombol berupa kata kerja yang menyebut hasilnya: "Simpan & bagikan", "Salin nominal".
- Error menyebut masalah lalu jalan keluarnya: "Cek koneksi internet kamu, lalu coba lagi."
- Konfirmasi hapus: judul "Hapus item ini?", penjelasan menyebut akibatnya, tombol "Ya, hapus".

### Aksesibilitas

- Tombol yang hanya berisi ikon wajib punya `aria-label` yang menyebut objeknya: `Hapus Nasi goreng`.
- Pilihan memakai `aria-pressed`, `role="radio"`, atau `role="tab"`, sesuai perilakunya.
- Avatar di samping nama memakai `alt=""`. Ikon hiasan memakai `aria-hidden`.
- Elemen yang bisa diklik adalah `<button>` atau `<a>`, bukan `<div onClick>`.

---

## 9. Pola lama dan penggantinya

| Pola lama | Ganti dengan |
|---|---|
| Kartu melayang bertumpuk di HP | `FlatSectionsProvider` + `SectionCard` |
| `shadow-lg shadow-primary/20` di tombol | Hapus. Termasuk bawaan `AddButton` dan tombol `SuccessSection` |
| Lingkaran `blur-2xl`/`blur-3xl` di pojok kartu | Hapus |
| `uppercase tracking-widest text-[10px]` | `text-xs font-semibold text-muted-foreground`, sentence case |
| `font-black`, `font-extrabold` | `font-bold` |
| `text-[8px]`, `text-[9px]`, `text-[10px]` untuk isi | `text-xs`, atau `text-[11px]` untuk badge |
| Ikon Lucide di lingkaran `bg-primary/10` | Mini ikon |
| `TabsUnderline` untuk 2–3 tampilan | `SegmentedControl` |
| `EmptyState`, `IllustratedEmptyState` | Pola kosong di [bagian 6](#6-keadaan-halaman) dengan ilustrasi spot |
| `LoadingIndicator` satu halaman penuh | Skeleton seukuran konten |
| `InfoBanner` untuk peringatan | `NoticeBanner` |
| `InfoBanner` untuk penjelasan | Teks `text-xs text-muted-foreground` di bawah judul |
| Border `border-primary/10` di kotak isi | `border-slate-200/80` |
| `confirm()` bawaan browser | `ConfirmationModal` |
| Form yang membuka di tengah halaman | `BottomSheet` |
| "Berhasil! … 🎉" di toast | Kalimat pendek tanpa emoji: "Dompet ditambahkan" |

Untuk mencari pola lama di sebuah folder:

```bash
grep -rnE 'font-(black|extrabold)|shadow-(md|lg|xl) shadow-primary|blur-(2|3)xl|uppercase|tracking-widest|text-\[(8|9|10)px\]|<(Illustrated)?EmptyState|<LoadingIndicator|<InfoBanner|confirm\(' src/components/goals --include='*.tsx'
```

Hasilnya daftar untuk ditinjau, bukan untuk diganti semua. Badge angka kecil dan gambar struk untuk dibagikan boleh berbeda.

---

## 10. Checklist polish

**Tata letak**
- [ ] Di 375px: section penuh sampai tepi, celah abu-abu 8px, tidak ada scroll ke samping
- [ ] Di 640px ke atas: kembali menjadi kartu, lebar maksimal 600px
- [ ] Tidak ada kotak di dalam kotak yang tidak perlu
- [ ] Konten terakhir tidak tertutup footer sticky atau bottom nav

**Isi**
- [ ] Satu tombol utama per layar
- [ ] Satu angka utama, dan semua nominal memakai `tabular-nums`
- [ ] Nama panjang, nominal 9 digit, dan daftar 10+ orang tetap rapi
- [ ] Teks sesuai [aturan bahasa](#bahasa)

**Keadaan**
- [ ] Loading berupa skeleton, dan tidak meloncat saat data datang
- [ ] Kosong, gagal memuat, dan tidak ditemukan sudah dibuat
- [ ] Data yang belum lengkap ditandai di barisnya

**Interaksi**
- [ ] Area sentuh minimal 44px
- [ ] Bisa dipakai dengan keyboard, dan fokus terlihat
- [ ] Animasi mati saat reduced motion
- [ ] Event tracking dan `id` yang dipakai tutorial (`onboarding-…`) tidak ikut hilang

**Kode**
- [ ] Memakai komponen dari bagian 4, tanpa salinan baru
- [ ] Ikon baru terdaftar di `registry.tsx`
- [ ] Halaman lain yang memakai komponen yang diubah sudah dicek

---

## 11. Keputusan saat kode acuan berbeda

Wizard dipoles lebih dulu daripada halaman ringkasan dan detail, jadi ada beberapa perbedaan. Pilihan untuk halaman baru umumnya mengikuti yang lebih baru:

| Hal | Di kode acuan | Dipilih |
|---|---|---|
| Judul section | Wizard `text-lg` Title Case, ringkasan `text-base` sentence case | `text-base`, sentence case |
| Radius kotak isi | Wizard `rounded-sm`, ringkasan `rounded-md` | `rounded-md` untuk kotak, `rounded-sm` untuk kontrol |
| Teks tombol footer | Langkah 1 dan 4 `text-lg`, langkah 2 dan 3 `text-base` | `text-base` |
| Hijau untuk teks | `text-success` dan `text-emerald-600` | `text-emerald-600`, karena kontrasnya lebih baik |
| Bayangan section di desktop | `shadow-soft`, `shadow-sm`, `shadow-md` | Bawaan `SectionCard`, tanpa tambahan |
| Blur di pojok kartu | Masih ada di ringkasan versi desktop | Tidak dipakai |
| Nama orang di grid | `text-[10px]` | `text-[11px]` |
| Tombol bagikan di detail | `<button>` buatan sendiri | `Button` dengan `h-12` |

Kalau sebuah halaman butuh pola yang belum ada di sini, tambahkan polanya ke dokumen ini di PR yang sama.
