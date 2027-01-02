# Feature Audit SplitBill: Desember 2026

Backlog implementasi berdasarkan data GA4. Dikerjakan satu per satu, centang item yang selesai dan isi kolom "Hasil" setelah diukur ulang.

- **Sumber data**: GA4 property `split_bill`, report *Pages and screens* dan *Events*
- **Periode**: 30 Sep – 28 Des 2026 (90 hari), 2.584 user, 13.343 page views
- **Catatan**: angka step funnel bertanda `~` adalah gabungan dua versi nama step (typo "Bil" sebelum 1 Nov, sudah di-fix di `d18566c`), jadi user bisa terhitung dobel.
- **BigQuery**: GA4 sudah di-link ke project `split-bill-498520` (daily export, mulai 29 Des 2026). Untuk ukur ulang setelah implementasi, pakai dataset `analytics_526447429`.

## Status implementasi (per 30 Des 2026)

| Branch | Isi | PR | Status |
|---|---|---|---|
| `feat/analytics-audit-fase-1` | Fase 0 (T1–T5) + I1 + I2 + I4 + I6, D1 + D2 (+ redesign `/member/wallet`), D5 | [#212](https://github.com/agusbudbudi/splitbill-web/pull/212) | Open, `next build --webpack` lolos di `34f4b37` (30 Des) |
| `feat/dicebear-jonna` | Di luar backlog: avatar DiceBear satu helper, style jonna | [#213](https://github.com/agusbudbudi/splitbill-web/pull/213) | Open, `next build --webpack` lolos |

- `feat/analytics-audit-fase-1` sudah berisi commit Fase 0. Merge cukup lewat #212; branch `feat/analytics-audit-fase-0` tidak perlu di-PR terpisah.
- **Wajib setelah #212 deploy**: cek GA4 Realtime. GA sekarang hanya dimuat kalau `VERCEL_ENV === "production"`; kalau Realtime kosong, env itu tidak ter-expose dan GA mati.
- Semua item yang bisa dikerjakan tanpa menunggu data sudah selesai. I3 menunggu ±2 minggu data setelah #212 deploy. D3–D7 butuh keputusan produk.

### Tindak lanjut di luar branch ini

- **Backend (`splitbill-be`)**: hapus endpoint `/api/payment/create` dan `/api/payment/{id}` (sisa D1).
- **Backend (`splitbill-be`)**: hapus model `Participant` (`lib/models/Participant.js`), endpoint `/api/participants` + `/api/participants/[participantId]` (`api/participants/`), dan routing-nya di `netlify/functions/api.js`. Tidak dipanggil web (juga tidak pernah di git history) maupun admin panel. **Sebelum drop collection `participants` di MongoDB, cek dulu isinya.** Jangan tertukar dengan field `participants` di `SplitBillRecord` / `SplitLaterBucket`, itu tetap dipakai.
- **Temuan code review di perubahan lokal yang belum di-commit** (bukan bagian audit):
  - `src/app/subscription/payment/[orderId]/page.tsx`: tampilan QRIS dihapus tanpa fallback, jadi order Pakasir lama yang hanya punya `qrisData` (tanpa `paymentUrl`) tidak bisa dibayar. Tombol "Bayar Sekarang" juga tetap aktif setelah timer habis.
  - `src/components/homepage/HomepageFooter.tsx`: badge pihak ketiga di-hotlink tanpa `rel="noreferrer"`.
- **Data tes**: satu split bill tes tersimpan ke production saat menguji I6 (id `6b33cc6ab1c935062011836a`); hapus dari Riwayat kalau tidak dipakai.

---

## Ringkasan

Masalah terbesar ada di wizard split bill. Dari 1.258 user yang mulai, cuma **102 (~8%)** yang sampai halaman Hasil. Di luar itu ada beberapa fitur dengan penggunaan hampir nol yang bisa di-deprecate untuk mengurangi beban maintenance.

### Funnel wizard split bill (baseline)

| Tahap | Event | User | Drop |
|---|---|---|---|
| Buka `/split-bill` | `page_view` | 1.647 | |
| Mulai wizard | `bill_funnel_start` | 1.258 | −24% |
| Step 2 (Bill) | `bill_step_completed` step_name=Bill/Bil | ~900 | −28% |
| Step 3 (Detail) | `bill_step_completed` step_name=Detail | 347 | **−61%** |
| Step 4 (Hasil) | `bill_calculated` | 102 | **−71%** |
| Share | `bill_shared` | 83 | |

### Urutan kerja

| # | ID | Item | Tipe | Status |
|---|---|---|---|---|
| 1 | T1 | Event untuk interstitial ad | Tracking | [x] |
| 2 | T2 | Pisahkan jenis error AI scan | Tracking | [x] |
| 3 | I1 | Buka gate import AI scan untuk tamu | Improve | [x] |
| 4 | I2 | Bulk split item kosong di step 2 | Improve | [x] |
| 5 | D1 | Hapus payment standalone | Deprecate | [x] |
| 6 | D2 | Hapus halaman `/wallet` (pindah ke `/member/wallet`) | Deprecate | [x] |
| 7 | I3 | Ukur dan perbaiki drop step 3 → 4 (ad) | Improve | [ ] |
| 8 | I4 | Fallback manual setelah scan gagal (state gagal di modal scan) | Improve | [x] |
| 9 | T3 | `bill_input_method` cuma saat user ganti tab | Tracking | [x] |
| 10 | T4 | Pisahkan sumber `checkout_initiated` | Tracking | [x] |
| 11 | I5 | Investigasi subscription: 0 user sampai payment | Investigasi | [x] |
| 12 | I6 | Kurangi drop-off form tambah metode bayar | Improve | [x] |
| 13 | D3 | Deprecate Collect Money | Deprecate | [ ] |
| 14 | D4 | Deprecate atau freeze Shared Goals | Deprecate | [ ] |
| 15 | D5 | Hapus halaman kelola teman (kelola pindah ke wizard) | Deprecate | [x] |
| 16 | D6 | Keluarkan Donate dari navigasi | Deprecate | [ ] |
| 17 | D7 | Keputusan produk: Invoice | Keputusan | [ ] |
| 18 | T5 | Bersihkan halaman debug dari data production | Tracking | [x] |

Alasan urutan: T1 dan T2 duluan karena murah dan dibutuhkan untuk mengukur dampak I1 sampai I4. D1 dan D2 cepat dan tanpa risiko (traffic hampir nol).

---

## Fase 0: Tracking

### T1. Event untuk interstitial ad

- **Masalah**: iklan tampil untuk non-VIP tepat di transisi step 3 → 4, titik dengan drop 71%. Belum ada event untuk tahu berapa user yang melihat iklan lalu pergi.
- **Kode**: `src/app/split-bill/SplitBillClientPage.tsx` (`advanceStep`, sekitar baris 760–770; render `InterstitialAdModal` sekitar baris 1874), `src/components/ads/InterstitialAdModal.tsx`, `src/lib/gtag.ts`
- **Solusi**: tambah event `ad_impression` (saat modal tampil), `ad_closed` (param `watched_ms`, `skipped: boolean`), dan pastikan `ad_cta_click` tetap jalan. Sertakan `placement: "wizard_step3_to_4"`.
- **Selesai jika**: ketiga event muncul di GA4 DebugView. Param `placement` didaftarkan sebagai custom dimension.
- **Hasil** (diimplementasi 29 Des 2026, PR #212, belum di-merge):
  - Event baru: `ad_impression`, `ad_closed` (`watched_ms`, `method`: `skip_pill` | `continue_button`), `ad_abandoned` (`watched_ms`). Semua event ad, termasuk `ad_cta_click`, sekarang membawa `placement`.
  - `placement`: `wizard_step3_to_4` (wizard) dan `chat_summary` (chat).
  - Iklan tidak bisa di-skip sebelum countdown habis, jadi param `skipped` diganti cara tutup (`method`).
  - `ad_abandoned` terkirim saat tab tersembunyi atau halaman ditinggal ketika iklan masih tampil, kecuali karena klik CTA (CTA membuka tab baru; setelah user kembali, pergi berikutnya dihitung abandon lagi). User yang pindah app lalu kembali tetap mengirim `ad_closed` setelahnya. Jadi drop sebenarnya = user dengan `ad_abandoned` tanpa `ad_closed`.
  - **Bug UI yang ikut diperbaiki**: countdown di-reset lewat effect, sehingga frame pertama iklan selalu menampilkan state "selesai" (tombol Lanjut / Skip ad). Sekarang di-reset saat render.
  - **Koreksi 1 Jan 2027**: `ad_impression` tidak pernah masuk GA (0 baris di BigQuery 30–31 Des, padahal `ad_closed` ada 11 user). Nama itu di-reserve GA4 untuk ad revenue dan dibuang diam-diam. Diganti `interstitial_shown` (param sama). Data impression baru terkumpul mulai deploy perbaikan ini; sebelum itu, pakai `ad_closed` + `ad_abandoned` sebagai pengganti jumlah tayang.

### T2. Pisahkan jenis error AI scan

- **Masalah**: `bill_scan_completed status=error` (352 event, 153 user, 26%) mencampur error 429 (kuota tamu habis) dengan error AI sungguhan. Error rate asli tidak diketahui.
- **Kode**: `src/components/splitbill/AIScanForm.tsx` sekitar baris 366–385, `src/lib/gtag.ts` (`trackSplitBill.aiScan`)
- **Solusi**: tambah param `error_type`: `quota_limit` | `ai_failed` | `network` | `unknown`. Daftarkan sebagai custom dimension.
- **Selesai jika**: breakdown `error_type` terlihat di report Events.
- **Hasil** (diimplementasi 29 Des 2026, PR #212, belum di-merge):
  - `bill_scan_completed` dengan `status=error` sekarang membawa `error_type`. Klasifikasinya ada di `classifyScanError` (`src/lib/AIService.ts`).
  - **Bug yang ikut diperbaiki**: `scanReceipt` membungkus ulang error tanpa `status`, jadi cek `err.status === 429` di `AIScanForm` tidak pernah true. Tamu yang kuotanya habis selama ini melihat pesan "AI Billy lagi sibuk", bukan pesan limit scan. Sekarang `status` dan error asli (`cause`) ikut diteruskan. Pesan kuota dibedakan untuk tamu ("Daftar dulu yuk") dan user login ("Kuota scan AI kamu hari ini udah habis").
  - Respons 5xx non-JSON (SyntaxError saat parse) dihitung `ai_failed`. Gagal fetch gambar dari URL tersimpan dihitung `network`.
  - Event `bill_scan_fallback_manual` untuk wizard belum dibuat; masuk scope I4.

### T3. `bill_input_method` cuma saat user ganti tab

- **Masalah**: event terpicu saat tab default dibuka (`SplitBillClientPage.tsx:286`), sehingga 100% user tercatat "ai". Angkanya bukan pilihan user.
- **Kode**: `src/app/split-bill/SplitBillClientPage.tsx` baris 286, 1017, 1046
- **Solusi**: hapus pemanggilan saat mount. Kirim event hanya saat user klik tab, dengan param `from` dan `to`.
- **Hasil** (diimplementasi 29 Des 2026, PR #212, belum di-merge):
  - Event saat mount dihapus. `bill_input_method` hanya terkirim saat tab benar-benar berganti.
  - Param: `method` (tujuan), `from` (asal), `trigger`: `tab` (klik tab) atau `scan_form` (link "isi manual" di form AI scan, dari barrier kuota atau scan gagal).
  - Pembagian AI vs manual secara keseluruhan sekarang dari param `input_method` di `bill_step_completed` step 3 (tab yang aktif saat user lanjut dari step 2).
  - **Perhatian**: angka `bill_input_method` setelah deploy tidak bisa dibandingkan dengan baseline (baseline mencatat semua user yang buka step 2).

### T4. Pisahkan sumber `checkout_initiated`

- **Masalah**: `checkout_initiated` dipicu dari halaman subscription dan dari barrier kuota AI scan (`AIScanForm.tsx:440, 484`, `AIScanQuotaBanner.tsx:97`). Funnel subscription jadi tercampur.
- **Solusi**: barrier kuota cukup kirim `premium_feature_click`. `checkout_initiated` hanya dari `SubscriptionClientPage.tsx:52`. Atau tambah param `source`.
- **Hasil** (diimplementasi 29 Des 2026, PR #212, belum di-merge):
  - Tiga pemanggilan `initiateCheckout` di barrier kuota dihapus (`AIScanForm` x2, `AIScanQuotaBanner` x1). Barrier tetap mengirim `premium_feature_click`.
  - `checkout_initiated` sekarang membawa `source: "subscription_page"`, supaya data lama (campuran) dan baru bisa dibedakan.

### T5. Bersihkan halaman debug dari data production

- **Data**: `/tmp-ad-check` (9 views), `/tmp-finalize-check` (4), `/preview/landing` (65 views dari 3 user) tercatat di production.
- **Solusi**: hapus route `tmp-*` kalau sudah tidak dipakai. Untuk `/preview/landing`, matikan GA di route itu atau tambahkan internal traffic filter di GA4.
- **Hasil** (diimplementasi 29 Des 2026, PR #212, belum di-merge):
  - Route `tmp-*` sudah tidak ada di code, dan `/preview/landing` sudah mematikan GA (`ga-disable-<id>`) sejak dibuat. Jadi data ini hampir pasti datang dari **localhost dan preview deploy**: `NEXT_PUBLIC_GA_MEASUREMENT_ID` ada di `.env`, dan GA dimuat di semua environment.
  - Sekarang `src/app/layout.tsx` hanya memuat GA kalau `VERCEL_ENV === "production"`. Localhost (`next dev` maupun `next build && next start`) dan preview deploy tidak mengirim data lagi. Untuk tes di GA4 DebugView, set `NEXT_PUBLIC_GA_DEBUG=true`.
  - **Cek setelah deploy**: buka GA4 Realtime dan pastikan traffic production masih masuk. Kalau tidak ada, berarti system env `VERCEL_ENV` tidak ter-expose di project Vercel.
  - `trackEvent` tetap `console.log` di dev walaupun GA tidak dimuat, jadi event masih bisa dicek di console.

### Setelah deploy Fase 0

Custom definitions di GA4 (Admin → Custom definitions). **Sudah didaftarkan 30 Des 2026.**

Batas property standar: 50 custom dimension event-scoped, dan property ini sudah pakai 47. Jadi param baru di PR #212 **memakai ulang nama param yang sudah terdaftar**, dan hanya 1 dimension + 1 metric yang ditambah. `user_type` (tidak dikirim kode mana pun) di-archive. Posisi sekarang 47/50.

Didaftarkan baru:

| Nama | Scope | Param | Tipe |
|---|---|---|---|
| Scan Error Type | Event | `error_type` | Dimension |
| Ad Watched | Event | `watched_ms` | Metric (milidetik) |

Param yang memakai dimension/metric yang sudah ada (deskripsinya sudah diperbarui):

| Event | Param dikirim | Isi |
|---|---|---|
| `interstitial_shown` / `ad_closed` / `ad_abandoned` | `placement` | `wizard_step3_to_4`, `chat_summary` |
| `ad_closed` | `method` | `skip_pill`, `continue_button` (cara tutup iklan) |
| `bill_input_method` | `method`, `entry_point` | metode baru; `tab` / `scan_form` (pemicu) |
| `bill_step_completed` | `method` | `ai` / `manual` (step 3) |
| `checkout_initiated` | `entry_point` | `subscription_page` |
| `payment_method_provider_selected` | `provider`, `method_type`, `entry_point` | `grid` / `other_list` / `custom` |
| `payment_method_added` | `provider`, `method_type`, `prefilled` | nama terisi otomatis atau tidak |
| `payment_method_drop_off` | `step` | `pick_provider` / `form_empty` / `form_partial` |
| `payment_method_shared` | `provider`, `method_count` (metric) | nama provider, atau `all_methods` |
| `payment_method_removed` | `method_type` | |
| `social_manage` | `type` | `open` / `edit_friend` / `delete_friend` / `create_group` / `edit_group` / `delete_group` |
| `bill_scan_imported` | `auth_state` | `login` / `guest` |

Tidak dikirim lagi (hemat slot): `from` di `bill_input_method` (selalu kebalikan dari `method`), `countdown_finished` di `ad_abandoned` (bisa dibaca dari `watched_ms`).

Lalu tunggu sekitar 2 minggu data sebelum mengerjakan I3 dan I4.

---

## Fase 1: Improve

### I1. Buka gate import AI scan untuk tamu

- **Prioritas**: tertinggi. Ini kebocoran terbesar di step 2 → 3.
- **Data**:
  - 756 user mulai AI scan, 641 user scan berhasil
  - **290 user** klik "Daftar Gratis & Import Hasil Scan" (`premium_feature_click` feature_name=`ai_scan_import_gate`)
  - Hanya **161 user** yang berhasil import (`bill_scan_imported`)
  - Total signup 90 hari: 161 user (dari semua sumber)
- **Masalah**: tamu yang scan-nya berhasil tidak bisa memakai hasil scan tanpa daftar. Kebanyakan yang kena gate tidak jadi daftar.
- **Kode**: `src/components/splitbill/AIScanForm.tsx` sekitar baris 676–705 (tombol import ter-gate untuk tamu)
- **Solusi**:
  1. Tamu boleh import hasil scan pertama langsung ke wizard.
  2. Ajakan daftar dipindah ke momen bernilai: simpan ke riwayat, share, atau scan kedua (kuota).
  3. Tetap tampilkan benefit daftar sebagai teks di bawah tombol, bukan sebagai blocker.
- **Risiko**: biaya Gemini per tamu tetap dibatasi kuota scan tamu yang sudah ada. Signup dari gate ini mungkin turun, jadi ukur signup total, bukan signup dari gate saja.
- **Metric sukses**: `bill_scan_imported` / `bill_scan_completed success` naik dari ~25% ke >60%. Step 3 reach naik. `user_signup` total tidak turun signifikan.
- **Hasil** (diimplementasi 29 Des 2026, PR #212, belum di-merge):
  - Tamu dapat tombol "Pakai N item ini" yang sama dengan user login. Gate diganti nudge satu baris "Mau tersimpan di riwayat? **Daftar gratis ›**" (`premium_feature_click` `ai_scan_import_nudge`). Simpan di step 3 tetap wajib login.
  - `bill_scan_imported` membawa `auth_state` (`login` / `guest`) untuk memisahkan import tamu dan user login.
  - Kalau server membalas 429 untuk tamu, kuota lokal ditandai habis (`markGuestQuotaExhausted`) dan barrier daftar yang sama langsung tampil, bukan error di atas tombol scan.
  - Tombol "Lanjutkan dengan Google" di `AuthModal` jadi primary CTA (`GoogleLoginButton variant="primary"`). Halaman `/login` dan `/register` tetap outline.
  - **Risiko yang diterima**: setiap 429 untuk tamu dianggap kuota hari itu habis. Frontend tidak bisa membedakan rate limit per tamu dari rate limit global. Batas hari tetap UTC (reset 07.00 WIB), sama seperti sebelumnya.

### I2. Bulk split item kosong di step 2 (awalnya: default assign di step 3)

- **Data**: `bill_validation_error`:
  - "Beberapa item belum di-assign..." **439 event, 124 user (rata-rata 3,5x per user)**
  - "Biaya tambahan belum di-assign..." 94 + 57 event (dua versi copy), 39 + 24 user
  - "Minimal harus ada 2 orang" 164 event, 133 user
- **Masalah**: user berulang kali kena error yang sama. Mereka tidak paham item mana yang belum lengkap.
- **Kode**: validasi di `src/app/split-bill/SplitBillClientPage.tsx` sekitar baris 795–830. Komponen assign item ada di `src/components/splitbill/`.
- **Solusi**:
  1. Item baru default "Split dengan: semua orang" dan "Dibayar oleh: orang pertama". User tinggal edit.
  2. Biaya tambahan (pajak/service/diskon) default proporsional ke semua.
  3. Kalau tetap ada yang kosong, scroll ke item pertama yang belum lengkap dan beri highlight, jangan cuma toast.
- **Metric sukses**: `bill_validation_error` per user turun di bawah 1,5x. Step 3 → 4 naik.
- **Hasil** (diimplementasi 29 Des 2026, PR #212, belum di-merge):
  - **Koreksi**: validasi ini terjadi saat keluar dari step 2 (Item), bukan step 3. Penyebab utama: item hasil scan masuk dengan `who: []`.
  - **Sudah ada sebagian sejak rilis 27 Des** (PR #209, masuk `main` 27 Des 23.44): highlight kuning per item, tombol "Atur N item lagi" yang scroll ke item belum lengkap, dan sheet "Siapa yang bayar?" saat import scan. Komponen bulk assign lama "Atur Cepat" (`QuickAssignHeader`) disembunyikan sejak 16 Jul (`SHOW_QUICK_ASSIGN = false`), jadi selama periode audit tidak ada cara bulk assign.
  - **Data awal setelah rilis 27 Des** (28 Des, 10 user mulai wizard vs 20–26 Des, 51 user): user kena error validasi 10% vs 12%, sampai Hasil 20% vs 12%. Sampel terlalu kecil untuk disimpulkan. Catatan: tombol "Atur N item lagi" sengaja memicu validasi untuk scroll ke item, jadi `bill_validation_error` sekarang juga terhitung saat user minta diantar, bukan cuma saat frustrasi.
  - **Yang ditambah**: banner `NoticeBanner` "N item belum di-split" + **Bagi rata ke semua** di atas daftar item (muncul kalau peserta ≥ 2). Hanya mengisi item yang `who`-nya kosong (`fillEmptyExpenseWho`); item yang sudah diatur dan "Dibayar oleh" tidak disentuh. Event `bill_bulk_assign` (`item_count`, `participant_count`).
  - **Tidak dipakai**: default otomatis "split ke semua" untuk item scan. Struk biasanya per orang, jadi default "semua" bisa diam-diam membuat hasil split salah.
  - `NoticeBanner` (`src/components/ui/`) jadi komponen reusable untuk banner dengan bar kiri + aksi. Banner "Tambahin teman dulu" di step 2 ikut memakainya.

### I3. Ukur dan perbaiki drop step 3 → 4 (interstitial ad)

- **Bergantung pada**: T1
- **Data**: 347 user sampai step 3, 102 sampai Hasil (−71%). Ad muncul tepat di transisi ini untuk non-VIP.
- **Langkah**:
  1. Setelah T1 jalan 2 minggu, hitung: `interstitial_shown` → `bill_calculated`. Bandingkan VIP vs non-VIP.
  2. Kalau ad terbukti penyebab drop besar: pindahkan iklan ke setelah hasil tampil (misalnya banner di halaman Hasil), atau tampilkan hasil dulu lalu iklan saat share/simpan.
- **Metric sukses**: step 3 → 4 di atas 50%, tanpa menurunkan `interstitial_shown` secara drastis.
- **Hasil**: belum dikerjakan. Menunggu ±2 minggu data event iklan setelah #212 deploy. Cara baca: user dengan `ad_abandoned` **tanpa** `ad_closed` = benar-benar pergi saat iklan; filter `placement = wizard_step3_to_4`.

### I4. Fallback manual setelah scan gagal

- **Bergantung pada**: T2
- **Data**: 153 user mengalami error scan. Wizard tidak punya event fallback ke manual (`bill_scan_fallback_manual` cuma ada di flow chat), jadi belum diketahui berapa yang lanjut manual.
- **Kode**: `src/components/splitbill/AIScanForm.tsx`, blok `{error && (...)}` di atas tombol "Mulai Scan AI"
- **Solusi**:
  1. Di state error `ai_failed` / `network` / `unknown`, tampilkan tombol outline "Isi manual aja" yang memanggil `onSwitchToManual`, dan ubah label tombol utama jadi "Coba scan lagi". `quota_limit` tidak perlu, karena 429 sekarang langsung menampilkan barrier (I1) yang sudah punya link "Input manual aja".
  2. Track klik tombol itu dengan `bill_scan_fallback_manual` (`flow_type: "wizard"`, `error_type`).
- **Metric sukses**: >50% user dengan `error_type=ai_failed` lanjut ke step 3.
- **Hasil** (diimplementasi 29 Des 2026, PR #212, belum di-merge). Rencana berubah: kegagalan tidak ditampilkan di halaman, tapi di modal scanning yang sama (`ScanSessionModal`, pindahan dari `ui/LoadingModal`), supaya user tidak perlu mencari error di halaman. Modal baru tertutup kalau scan berhasil.
  - State gagal + aksi: tidak terbaca (Ganti foto, Coba lagi), offline (Coba lagi), kuota tamu (Daftar Gratis & Lanjut Scan), kuota user non-VIP (Upgrade ke VIP), VIP kena 429 / `busy` (Coba lagi). Semua punya "Isi manual aja" dan tombol tutup.
  - "Ganti foto" langsung scan ulang di modal; tercatat sebagai percobaan baru (`retry_count: 0`).
  - Ilustrasi keluarga scan (bracket tebal ala sudut kartu): `ScanReceiptSpot` (polish), `ScanLockedSpot` (polish), baru `ScanUnreadableSpot` dan `ScanOfflineSpot`.
  - Tracking: `bill_scan_fallback_manual` (`flow_type: "wizard"`, `error_type`); `bill_input_method` trigger `scan_form`.
  - **Tombol back HP tidak menutup modal** (sengaja): versi dengan `history.pushState`/`back()` membatalkan navigasi ke `/subscription`, menimpa foto pengganti, dan memicu ulang semua effect `searchParams` di halaman.
  - **Bug lama ikut diperbaiki**: tab Input Manual ter-reset ke Scan AI setiap navigasi history (`SplitBillClientPage`, effect sekarang dikunci ke nilai `?tab=`).
  - Ukur setelah deploy: `bill_scan_fallback_manual` dibanding `bill_scan_completed status=error` per `error_type` (selain `quota_limit`).

### I5. Investigasi subscription: 0 user sampai payment

- **Data**: `/subscription` 59 views (39 user), `subscription_plans_viewed` 37 user, tapi `/subscription/payment/*` **0 views**.
- **Langkah**: tes manual alur pilih paket → payment. Cek apakah halaman payment tidak memicu `page_view` (misalnya redirect eksternal) atau memang tidak ada yang lanjut. Lihat juga T4.
- **Catatan**: saat audit ini ditulis, `src/app/subscription/payment/[orderId]/page.tsx` sedang dimodifikasi di branch `feat/ads-display-revamp`.
- **Hasil** (investigasi 29 Des 2026, tanpa perubahan kode):
  - **Bukan bug tracking.** `checkout_initiated` 43 user sama persis dengan jumlah klik barrier kuota AI scan (37 `ai_scan_guest_quota_barrier` + 6 `ai_scan_quota_barrier`), yang dulu ikut memicu event ini (sudah dipisah di T4). Artinya **tidak ada satu pun user yang klik beli** di halaman subscription.
  - Alur kode wajar: `handleBuy` cek token → `createOrder` → `router.push('/subscription/payment/<id>')`. Tanpa klik beli, halaman payment memang tidak pernah dibuka.
  - Kesimpulan: masalahnya di value proposition / pricing, bukan teknis. Setelah #212 deploy, `checkout_initiated` (dengan `source: "subscription_page"`) jadi angka bersih untuk minat beli.

### I6. Kurangi drop-off form tambah metode bayar

- **Data**: `payment_method_add_started` 50 user → `payment_method_added` 28 user. `payment_method_drop_off` 22 user (44%).
- **Kode**: `src/components/wallet/AddPaymentMethodBottomSheet.tsx` (dibuka dari step 3 wizard lewat `openAddWallet` di `SplitBillClientPage.tsx`)
- **Temuan kode (29 Des)**:
  - Form sudah ringkas: grid pilihan bank/e-wallet (`ProviderPickerGrid`), lalu 2 field (nama pemilik + nomor), plus nama bank kalau "BankTransfer".
  - `payment_method_drop_off` terkirim setiap sheet ditutup tanpa simpan, tanpa info sampai mana user mengisi.
  - ~~Isian hilang kalau sheet ditutup~~: **salah**. State ada di `AddPaymentMethodBottomSheet` yang tetap mounted; `BottomSheet` hanya unmount children-nya, jadi isian sudah bertahan sampai disimpan.
  - Masalah sebenarnya: di sheet full-screen, field baru muncul di bawah grid ±15 logo, jadi di HP sering di luar layar. Tidak ada prefill dan validasi inline.
- **Solusi** (rencana):
  1. Param `stage` di `payment_method_drop_off`: `no_provider` / `provider_only` / `partial`.
  2. Isian dipertahankan sampai berhasil disimpan.
  3. Nama pemilik terisi otomatis dari nama akun kalau user login (tetap bisa diedit).
- **Hasil** (diimplementasi 30 Des 2026, PR #212, belum di-merge):
  - Sheet 2 langkah. (1) Grid: 9 bank populer (BCA, BRI, Mandiri, BNI, BSI, SeaBank, Jago, blu BCA, CIMB Niaga) + "Bank lain" (list bisa dicari: Permata, BTN, Danamon, OCBC, Bank Neo, Superbank, Allo Bank, Bank Mega, Maybank, BCA Syariah, Krom, Jenius, plus ketik bebas "Pakai …") + 6 e-wallet (GoPay, OVO, DANA, ShopeePay, LinkAja, AstraPay baru). Sekali tap langsung ke form. (2) Form: kartu provider + "Ganti", field, preview "Begini teman kamu lihat", tombol simpan sticky. Panah back header mundur satu langkah; overlay tetap menutup (`BottomSheet` dapat prop `onBack`).
  - Kursor langsung ke field kosong pertama; nama pemilik terisi otomatis (dompet terakhir, lalu nama akun).
  - Validasi inline: rekening 8–18 digit; HP diawali 08/62, 10–13 digit, `62…` disimpan jadi `0…`. Nomor tampil per 4 digit, disimpan tanpa spasi; caret tidak loncat saat edit di tengah.
  - Jenius pindah dari e-wallet ke bank. `getProviderLogoInfo` cari di dua map + alias (case-insensitive), jadi data lama dan bank yang diketik manual tetap dapat logo; bank yang diketik manual disimpan dengan nama kanonik (`bca` → `BCA`).
  - Kartu pilih dompet (step 3 split bill, Collect Money) pakai komponen yang sama dengan preview (`WalletIdentity`): logo, nomor lengkap, a.n. Logo tanpa nama (logo kotak / bank ketik manual) ikut menampilkan nama provider.
  - Tracking: `payment_method_drop_off` + `step` (`pick_provider` / `form_empty` / `form_partial`, titik terjauh); baru `payment_method_provider_selected` (`provider`, `method_type`, `entry_point`: `grid` / `other_list` / `custom`); `payment_method_added` + `provider`, `prefilled`.
  - Ukur setelah deploy: rasio `payment_method_added` / `payment_method_add_started` (sebelumnya 56%), dan sebaran `step` di drop-off.

---

## Fase 2: Deprecate

Checklist umum untuk setiap fitur yang dihapus:
- [ ] Hapus route dan komponen
- [ ] 301 redirect di `next.config` atau `middleware.ts` ke halaman pengganti (jaga SEO dan link lama)
- [ ] Hapus dari `src/app/sitemap.ts` dan `src/app/robots.ts`
- [ ] Hapus link di navigasi: `src/components/home/NavigationMenu.tsx`, `src/components/homepage/HomepageFooter.tsx`, `src/components/member/MemberSidebarNav.tsx`, `src/app/all-feature/page.tsx`, `src/components/home/Banner.tsx`, `src/lib/landing/defaults.ts`
- [ ] Hapus store Zustand terkait di `src/store/` kalau tidak dipakai lagi
- [ ] Update tabel route di `CLAUDE.md`
- [ ] Untuk fitur yang menyimpan data di localStorage: beri notice dulu minimal 2 minggu sebelum dihapus

### D1. Hapus payment standalone

- **Data**: `/create-payment` dan `/pay/*` **0 views** dalam 90 hari. Tidak ada entry point (sesuai catatan di CLAUDE.md).
- **Kode**: `src/app/create-payment/`, `src/app/pay/[paymentId]/`, `src/components/payment/`
- **Catatan**: cek dulu apakah `src/components/payment/` dipakai fitur lain sebelum dihapus. Endpoint `/api/payment/*` di backend bisa dihapus terpisah.
- **Hasil** (30 Des 2026, branch `feat/analytics-audit-fase-1`):
  - Dihapus: `src/app/create-payment/`, `src/app/pay/`, `src/components/payment/`. Tidak ada import dari luar ketiga folder itu, tidak ada link navigasi, tidak ada di sitemap/robots, tidak ada konstanta endpoint di frontend.
  - `qrcode.react` tetap dipakai (`SocialSplitBillReceipt`), jadi dependency tidak dihapus.
  - Redirect di `next.config`: `/create-payment` → `/split-bill` (permanen), `/pay` dan `/pay/:paymentId` → `/` (sementara, karena link lama mungkin masih beredar di chat).
  - `CLAUDE.md` (lokal, di-gitignore) sudah diupdate.
  - **Belum**: hapus endpoint `/api/payment/create` dan `/api/payment/{id}` di repo `splitbill-be`.

### D2. Hapus halaman Wallet

- **Data**: `/wallet` + `/member/wallet` + `/member/wallet/[id]` total **5 views, 4 user**.
- **Tetap dipertahankan**: tambah metode bayar di dalam wizard split bill (28 user berhasil menambah). `useWalletStore` kemungkinan masih dibutuhkan oleh wizard.
- **Kode**: `src/app/wallet/`, `src/app/member/wallet/`, `src/components/wallet/`
- **Redirect**: `/wallet` dan `/member/wallet` → `/member`
- **Keputusan (30 Des 2026)**: hanya `/wallet` yang dihapus. `/member/wallet` dan `/member/wallet/[id]` **tetap**, nanti di-simplify dan di-polish.
- **Hasil** (30 Des 2026, branch `feat/analytics-audit-fase-1`):
  - Dihapus: `src/app/wallet/` (`page.tsx`, `WalletClientPage.tsx`). Komponennya (`PaymentMethodsTab`, `WalletSummaryHero`) tetap, dipakai `/member/wallet`.
  - Redirect permanen `/wallet` → `/member/wallet` di `next.config` (link lama dan konten CMS landing yang masih menyimpan `/wallet` tetap jalan).
  - Link diarahkan ke `/member/wallet`: `all-feature`, footer homepage ("Dompet Saya"), default landing CMS (`lib/landing/defaults.ts`), alt text `Banner`.
  - `/wallet` dibuang dari `protectedRoutes` + matcher di `middleware.ts`, `robots.ts`, dan `NOINDEX_PATHS` (sudah tercakup `/member`).
  - **Lanjutan: `/member/wallet` di-redesign** jadi kartu bertumpuk ala wallet app (`WalletStack`): kartu rasio kartu bank asli (ID-1), warna brand + efek glass + grain + watermark logo, lebar maks 400px. Tap kartu untuk nomor lengkap + Salin / Bagikan / Hapus (konfirmasi). Halaman detail `/member/wallet/[id]` (`WalletDetailPanel`) dihapus, redirect ke `/member/wallet?open=<id>`; kartu di Profil juga ke sana. Ikut dihapus: `PaymentMethodsTab`, `WalletSummaryHero`. Icon baru `sb-mini-copy`, `sb-mini-trash` (+ hue `rose`). Event baru `payment_method_shared`, `payment_method_removed`. Login redirect di middleware sekarang ikut membawa query string.

### D3. Deprecate Collect Money

- **Data**: `/collect-money` 45 views (31 user), rata-rata engagement **12 detik**. `/collect-money/cara-pakai` 5 views. Tidak ada event fitur.
- **Alasan**: user buka lalu pergi. Status lunas per orang sudah ada di split bill (`bill_monitor_status_click`).
- **Kode**: `src/app/collect-money/`, `src/components/collect-money/`, `src/store/useCollectMoneyStore`
- **Redirect**: `/collect-money` → `/split-bill`
- **Hasil**:

### D4. Deprecate atau freeze Shared Goals

- **Data**: `/shared-goals` 53 views (17 user), `/shared-goals/cara-pakai` 29 views. Tidak ada event fitur.
- **Opsi**: (a) freeze: tetap online, keluarkan dari navigasi utama, tidak dikembangkan lagi; (b) hapus dengan notice karena data user ada di localStorage.
- **Kode**: `src/app/shared-goals/`, `src/components/goals/`, `src/store/useSharedGoalsStore`
- **Hasil**:

### D5. Hapus halaman kelola teman

- **Data**: `/member/friends` 9 views (4 user), `social_add_friend` 2 event.
- **Tetap dipertahankan**: saran teman di wizard (`social_use_suggestion` 147 event, 40 user).
- **Solusi**: hapus halaman kelola, atau pindahkan edit/hapus teman ke dalam saran di wizard.
- **Kode**: `src/app/member/friends/`, `src/components/profile/FriendForm`, `GroupForm`
- **Keputusan (30 Des 2026)**: pindahkan edit/hapus ke wizard dulu, baru halaman dihapus.
- **Hasil** (30 Des 2026, branch `feat/analytics-audit-fase-1`):
  - Panel "Teman Tersimpan" di step 1 wizard (`SavedBestiesSelection`) dapat tombol **Kelola**: rename dan hapus teman, buat / edit / hapus circle (pakai ulang `FriendForm` dan `GroupForm`, hapus pakai konfirmasi). Mode kelola juga menampilkan circle tanpa anggota supaya bisa dibereskan.
  - Hapus atau rename hanya mengubah teman tersimpan; split bill yang sedang diisi tidak ikut berubah. Teman yang sedang ikut bill tidak bisa di-rename (pilihan di wizard berbasis nama, rename bikin dia dobel). Mode kelola juga punya "Tambah teman".
  - `BottomSheet` sekarang menghitung sheet yang terbuka, jadi sheet bertingkat (mis. `FriendForm` di dalam sheet bucket Split Later) tidak membuka kunci scroll halaman saat ditutup.
  - `FriendForm` sekarang cuma nama (field WhatsApp dibuang, tidak dipakai di mana pun), cek nama dobel, avatar pakai `getFriendAvatarUrl`. "Grup" diganti "circle" di `GroupForm`.
  - Dihapus: `src/app/member/friends/`, `FriendsPanel`. Redirect permanen `/member/friends` → `/split-bill`. Menu "Teman Saya" di sidebar member dibuang; langkah "Save Geng Squad" di `MemberGettingStarted` diarahkan ke `/split-bill`.
  - Tracking: event baru `social_manage` (`type`: `open` / `edit_friend` / `delete_friend` / `create_group` / `edit_group` / `delete_group`).
  - **Penyimpanan teman**: hanya lokal (`useFriendStore`, localStorage `friend-storage`), tidak ada panggilan API.

### D6. Keluarkan Donate dari navigasi

- **Data**: `/donate` 6 views (5 user).
- **Solusi**: keluarkan dari navigasi utama. Halaman boleh tetap ada untuk link langsung.
- **Hasil**:

### D7. Keputusan produk: Invoice

- **Data**: `/invoice/create` 51 views (31 user), rata-rata 14 detik. `/invoice` 20, `/member/invoice` 63. Detail history invoice total 4 views.
- **Pertanyaan**: apakah invoice termasuk arah produk? Kalau tidak, freeze (keluarkan dari navigasi utama). Kalau ya, perlu event per step wizard (6 step) dulu supaya tahu di mana user berhenti.
- **Hasil**:

---

## Ukur awal setelah #212 (BigQuery, 30–31 Des 2026)

Baru 2 hari dan musim liburan; sampel kecil, hanya arah. Ukur ulang penuh tetap ±13 Jan 2027.

| Metric | Baseline 90 hari | 30–31 Des |
|---|---|---|
| Step Bill → Detail | 39% | 72% (13/18 user) |
| Step Detail → Hasil | 29% | 54% (7/13) |
| Mulai wizard → Hasil | 8% | ~27% |
| Import / scan sukses (I1) | ~25% | 7/7 user (3 tamu) |
| Error "item belum di-assign" (I2) | 124 user, 3,5x/user | 1 user |
| Dompet tersimpan / mulai (I6) | 56% | 3/3 user |
| Iklan: tutup lalu lanjut vs pergi (I3) | n/a | 11 user `ad_closed`, 1 user `ad_abandoned` |
| `checkout_initiated` (`subscription_page`) | 0 | 0 |

Temuan lain:
- **Bot**: ±22 dari 88 user baru adalah desktop direct dari Singapore/China dengan engagement 0 detik. Kecualikan di query (`geo.country != 'Indonesia'` dan engagement 0) dan pakai comparison di GA4 UI.
- **Landing SEO `/split-bill`**: 17 user dari Google mendarat langsung di `/split-bill`, 10 pergi dalam <10 detik, 7 mulai wizard. Dari Google ke `/`: 9 dari 11 mulai.
- **Step 1**: "Minimal harus ada 2 orang" sekarang validation error teratas (7 event, 5 user).
- **AI scan**: `ai_failed` 4 user vs sukses 7 user. `bill_scan_fallback_manual` 1 user. Saat lanjut dari step 2, manual (8 user) lebih banyak dari AI (6).
- **Halaman bill publik**: 6 entrance dari link share, 4 pergi <10 detik, `bill_public_cta_click` 0.
- **Fitur sepi tetap sepi** (3 hari): `/collect-money` 2 user, `/donate` 1, `/invoice/create` 5. Mendukung D3, D6, D7.

### Backlog baru dari ukur awal

| ID | Item | Tipe | Status |
|---|---|---|---|
| T6 | Ganti `ad_impression` → `interstitial_shown` (nama reserved GA4) | Tracking | [x] (1 Jan 2027, belum deploy) |
| T7 | Filter bot standar untuk query BigQuery + comparison GA4 | Tracking | [ ] |
| I7 | Step 1: ganti toast "minimal 2 orang" dengan ajakan inline (tambah teman / chip nama cepat) | Improve | [ ] |
| I8 | Rincikan penyebab `ai_failed` (tidak terbaca, timeout, 5xx Gemini), pertimbangkan kompres/resize gambar | Improve | [ ] |
| I9 | Intro first-visit di `/split-bill` untuk pengunjung organic | Improve | [ ] |
| I10 | Perkuat CTA akuisisi di halaman bill publik | Improve | [ ] |

I3 turun prioritas: data awal menunjukkan iklan bukan penyebab utama drop. Pastikan dengan data `interstitial_shown` 2 minggu.

---

## Yang dipantau, belum diputuskan

| Fitur | Data | Alasan ditahan |
|---|---|---|
| Split Later | ~150 views, ~20 user, ada user yang kembali | Masih baru, butuh waktu lebih lama |
| Member level / membership / orders | 10 / 5 / 5 views | Terkait subscription, tunggu I5 |
| Tutorial | `tutorial_complete` 35 user | Belum ada event `tutorial_shown`, rasio belum bisa dihitung |

---

## Di luar backlog

| Perubahan | PR | Catatan |
|---|---|---|
| Avatar DiceBear: satu helper `getDicebearAvatarUrl` (`src/lib/utils/index.ts`), style personas 9.x → **jonna 11.x**, kulit terang saja (`f2ba8f,fccca6`) | [#213](https://github.com/agusbudbudi/splitbill-web/pull/213) | Invoice lama tetap menyimpan URL personas. Seed beda antar layar (misalnya `nama-0` di receipt vs `nama` di dashboard) belum diseragamkan. Penyesuaian avatar per gender sengaja tidak dibuat: tebakan dari nama tidak akurat dan API penebak gender mengirim nama teman ke pihak ketiga. |

---

## Cara ukur ulang

1. **GA4 UI**: Reports → Engagement → Events, set range yang sama panjang (misalnya 30 hari setelah rilis vs 30 hari sebelum). Tambah secondary dimension (Step Name, Error Message, Feature Name, AI Scan Status) lewat tombol `+` di kolom Event name.
2. **BigQuery** (data mulai 29 Des 2026): query tabel `split-bill-498520.analytics_526447429.events_*`. Funnel per user bisa dihitung presisi di sini, tanpa masalah dobel hitung.
3. Isi kolom **Hasil** di tiap item dengan angka sebelum/sesudah dan tanggal rilis.
