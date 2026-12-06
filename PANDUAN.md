# Panduan mengubah isi web

Hampir semua yang tampil di web diatur dari **satu file: `js/data.js`**. Buka file itu (bisa langsung di GitHub: klik file → ikon pensil ✏️ → edit → *Commit changes*), ubah teksnya, simpan. Selesai.

File lain tidak perlu disentuh, kecuali kalau mau ganti gambar atau video.

---

## 1. Ganti nama kanal, bio, jumlah pengikut, foto profil

Di bagian paling atas `js/data.js`:

```js
IAB.kanal = {
  nama: 'mzacky19',            // nama yang tampil besar
  handle: '@mzacky19',         // nama dengan @
  foto: 'assets/img/profil.jpg',
  pengikut: '238 jt',          // tulis bebas: '238 jt', '1,2 rb', dst.
  bio: '#freepalestine 🇵🇸'
};
```

**Ganti foto profil:** timpa file `assets/img/profil.jpg` dengan foto baru dengan nama yang sama. Pakai foto persegi (kotak), minimal 320×320 piksel.

---

## 2. Ganti judul, deskripsi, views, waktu, jumlah suka

Setiap konten di `IAB.konten` bentuknya seperti ini:

```js
{
  id: 'gta-vi-ngawi-city',               // alamat halaman: #tonton/gta-vi-ngawi-city
  jenis: 'video',                         // 'video' | 'audio' | 'tautan'
  judul: 'GTA VI Ngawi City #JMK48',
  thumb: 'assets/img/poster-gta-vi.jpg',  // gambar kecil di beranda
  durasi: '0:11',
  views: '67.340.512',                    // angka lengkap (di halaman tonton)
  viewsSingkat: '67 jt',                  // angka pendek (di beranda)
  waktu: '1 hari yang lalu',
  suka: '5,2 jt',
  src: 'assets/video/gta-vi-ngawi-city.mp4',
  deskripsi: [
    'Paragraf pertama.',
    'Paragraf kedua.',
    '• Poin bisa ditulis pakai tanda titik bulat seperti ini.'
  ],
  komentar: [ ... ]
}
```

- **Deskripsi:** setiap teks di dalam `[ ]` = satu paragraf. Tambah paragraf dengan menambah baris baru yang diapit tanda kutip dan diakhiri koma.
- **Urutan di beranda** mengikuti urutan di file. Mau pindah posisi, potong satu blok `{ ... },` lalu tempel di tempat lain.

---

## 3. Ganti atau tambah komentar

```js
komentar: [
  { u: 'nadyaaa.r', t: '1 hari yang lalu', s: '18 rb', isi: 'isi komentarnya' },
  { u: 'rizkyfaturr', t: '5 jam yang lalu', s: '920', isi: 'komentar lain' }
]
```

| Kolom | Isinya |
| --- | --- |
| `u` | nama pengguna (tanpa @) |
| `t` | waktu |
| `s` | jumlah suka |
| `isi` | isi komentar |

Avatar dibuat otomatis dari nama pengguna, jadi tidak perlu gambar.

---

## 4. Ganti lagu (audio)

Di konten yang `jenis: 'audio'`:

```js
src: 'https://cdn.aceimg.com/nz1kuIMoe.mp3',      // lagu dari internet
srcLokal: 'assets/audio/teman-begadang.mp3',      // lagu dari folder web sendiri (dicoba duluan)
```

- **Cara paling bagus:** taruh file mp3 di folder `assets/audio/` dengan nama yang sama seperti di `srcLokal`. Kalau file itu ada, lagu diambil dari situ dan spektrumnya membaca lagu aslinya.
- **Kalau mau pakai link dari internet saja:** ganti `src` dengan link mp3 baru (harus link langsung ke file `.mp3`, bukan link halaman).
- Durasi lagu terisi otomatis, jadi `durasi: ''` biarkan kosong.

---

## 5. Ganti atau tambah video

1. Upload file video ke `assets/video/`. Pakai format **.mp4**, nama huruf kecil tanpa spasi, misalnya `video-baru.mp4`.
2. Siapkan gambar sampul (poster): screenshot satu adegan, simpan sebagai `.jpg` di `assets/img/`, misalnya `poster-video-baru.jpg`.
3. Di `js/data.js`, salin satu blok konten video yang sudah ada, tempel di daftar, lalu ubah isinya:

```js
{
  id: 'video-baru',                          // harus unik, huruf kecil, pakai tanda -
  jenis: 'video',
  judul: 'Judul Video Baru',
  thumb: 'assets/img/poster-video-baru.jpg',
  durasi: '0:30',
  views: '1.204.330',
  viewsSingkat: '1,2 jt',
  waktu: 'Baru saja',
  suka: '84 rb',
  src: 'assets/video/video-baru.mp4',
  deskripsi: [ 'Deskripsinya di sini.' ],
  komentar: []
},
```

**Ganti video yang sudah ada:** cukup timpa file mp4-nya dengan nama yang sama. Kalau namanya beda, ubah juga `src` di data.

**Ukuran file:** GitHub menolak file di atas 100 MB, dan web juga jadi lambat. Usahakan tiap video di bawah 20 MB.

---

## 6. Ganti tautan (link HBD, jangan_dibuka, atau tautan baru)

Alamat tautan disimpan tersandi supaya tidak kebaca langsung. Cara membuat sandinya:

1. Buka web kamu di browser laptop.
2. Tekan **F12**, lalu pilih tab **Console**.
3. Ketik perintah ini (ganti alamatnya), lalu tekan Enter:
   ```js
   IAB.sandi('https://alamat-tujuan.com')
   ```
4. Salin teks hasilnya (tanpa tanda kutip), lalu tempel di kolom `tujuan` pada konten tautan:
   ```js
   tujuan: 'HASIL_SANDI_DI_SINI',
   ```

Teks di bawah tombol "Kunjungi" diatur di `catatanLayar`.

---

## 7. Hapus konten

Hapus satu blok lengkap, dari `{` sampai `},`, di `js/data.js`. File video atau gambarnya boleh ikut dihapus dari `assets/` supaya repo tidak berat.

---

## 8. Ganti video intro

Timpa `assets/video/intro.mp4` dengan video baru dengan nama yang sama.

Catatan: animasi kotak oranye di akhir intro diatur untuk posisi logo "bang" di video yang sekarang. Kalau intronya diganti video lain, buka `js/gerbang.js` dan atur angka `BOX` (posisi kotak dalam piksel video), atau biarkan saja: transisinya tetap jalan, hanya posisi awal kotaknya yang mungkin tidak pas.

---

## Hal yang sering bikin error

- **Tanda kutip di dalam teks.** Kalau teks mengandung tanda petik satu `'` (contoh: O'Pry), apit teksnya pakai tanda kutip dua: `"Sean O'Pry Snapping Fingers"`. Atau tulis `\'` (contoh: `'Sean O\'Pry'`).
- **Koma.** Setiap baris isian dan setiap blok `{ ... }` dipisah koma. Koma yang hilang atau berlebih bisa bikin web kosong.
- **Nama file harus sama persis,** termasuk huruf besar-kecil. Di hosting, `Video.mp4` dan `video.mp4` dianggap file berbeda.

**Kalau setelah diubah web jadi kosong:** buka web, tekan F12 → Console. Tulisan merah di sana biasanya menunjukkan baris yang salah di `data.js`.

---

## Setelah mengubah

1. Simpan atau commit perubahan di GitHub. Hosting (misalnya Cloudflare Pages) biasanya memperbarui web otomatis dalam 1–2 menit.
2. Kalau perubahan belum muncul, buka web dengan **Ctrl + Shift + R** (laptop), atau tutup lalu buka lagi tab-nya (HP), supaya browser tidak memakai versi lama.

---

## 9. Halaman ucapan ulang tahun (folder `hbd/`)

Halaman ini terbuka di `domainkamu/hbd/`. Alurnya: isi nama dan foto (opsional) → tiup lilin → cerita ucapan + musik → foto di akhir.

| Mau mengubah | Buka file | Cari |
| --- | --- | --- |
| Kalimat-kalimat ucapan | `hbd/index.html` | bagian `<!-- 3. CERITA -->` (teks di dalam `.one`, `.three`, `.hbd-chatbox`, `.idea-1` sampai `.idea-6`, `.wish-text`) |
| Isi pesan tombol "Kirim ucapan" | `hbd/js/hbd.js` | `Semoga semua impianmu tercapai` |
| Jumlah lilin | `hbd/js/hbd.js` | `JUMLAH_LILIN = 5` |
| Sapaan di bawah nama | `hbd/js/hbd.js` | `SAPAAN_DENGAN_NAMA` dan `SAPAAN_TANPA_NAMA` |
| Foto default (nasi goreng) | `hbd/img/` | timpa `nasi-goreng.jpg` dengan foto lain, nama file sama |
| Musik | `hbd/music/` | timpa `hbd.mp3` dengan lagu lain, nama file sama |

**Link buat teman** (tombol **Bikin link buat teman** di akhir halaman):

- **Pakai foto:** hasilnya link pendek seperti `domainkamu/hbd/index.html?id=k7Qm2xPa`. Nama dan foto teman sudah terkunci, jadi saat dibuka halaman siapkan dilewati dan dia langsung tiup lilin. Fitur ini butuh penyimpanan KV, lihat bagian 10.
- **Tanpa foto:** hasilnya `domainkamu/hbd/index.html?untuk=Nama`. Namanya terkunci dan fotonya pakai default. Link ini bisa juga diketik manual.

**Catatan:**
- Fitur tiup pakai mikrofon hanya jalan kalau web dibuka lewat `https://`. Di hosting seperti Cloudflare Pages otomatis sudah https. Kalau mikrofon tidak bisa dipakai, pengunjung tetap bisa tap atau usap lilinnya.
- Animasi memakai GSAP versi 2 yang sudah disertakan di `hbd/js/TweenMax.min.js`, jadi tidak bergantung pada CDN.


---

## 10. Mengaktifkan penyimpanan foto untuk link teman (sekali saja)

Supaya foto teman bisa ikut di link, web butuh tempat menyimpan foto. Pakai **Cloudflare KV** (gratis) yang dibaca oleh file `functions/api/ucapan.js`.

**Syarat:** proyek Cloudflare Pages harus terhubung ke repo GitHub (deploy otomatis setiap commit). Kalau proyeknya dibuat dengan cara upload folder manual, folder `functions` tidak dijalankan.

### Langkah

1. **Buat KV namespace**
   - Buka dash.cloudflare.com → menu **Storage & Databases** → **Workers KV** (atau cari "KV" di kolom pencarian dashboard).
   - Klik **Create instance** (atau **Create namespace**), isi nama, misalnya `hbd-ucapan`, lalu klik **Create**.
2. **Hubungkan ke proyek Pages**
   - Buka **Workers & Pages**, lalu pilih proyek `iniapaanbang`.
   - Masuk ke **Settings** → **Bindings** → **Add** → **KV namespace**.
   - **Variable name:** `HBD_KV`. Harus persis seperti ini, huruf besar semua.
   - **KV namespace:** pilih `hbd-ucapan`, lalu klik **Save**.
3. **Deploy ulang.** Binding baru aktif setelah deploy berikutnya. Cara termudah: commit perubahan apa saja di GitHub, atau buka **Deployments**, pilih deploy terakhir, lalu klik **Retry deployment**.
4. **Tes:** buka `domainkamu/hbd/`, selesaikan sampai akhir, klik **Bikin link buat teman**, isi nama dan pilih foto, lalu **Buat link**. Kalau berhasil, muncul tulisan "Link sudah jadi" tanpa peringatan.

Kalau KV belum diatur, tombol tetap jalan. Linknya dibuat dengan nama saja, dan muncul pesan "Foto belum bisa disimpan".

### Batas gratis Cloudflare KV

| Batas | Jumlah |
| --- | --- |
| Link baru (penulisan) | 1.000 per hari |
| Link dibuka (pembacaan) | 100.000 per hari |
| Penyimpanan | 1 GB, sekitar 15.000+ foto, karena tiap foto dikecilkan jadi sekitar 50 KB |

### Pengaturan di `functions/api/ucapan.js`

| Pengaturan | Isi sekarang |
| --- | --- |
| `MASA_SIMPAN_HARI` | link dan foto otomatis terhapus setelah 365 hari |
| `MAKS_FOTO_BYTE` | batas ukuran foto |

---

## 11. Halaman "jangan dibuka" (folder `jangan-dibuka/`)

Alamatnya `domainkamu/jangan-dibuka/`. Alurnya: notifikasi pesan → DM dari mzacky19 → pilih **Boleh** atau **Gamau** → taman bunga + lagu → ajakan **Balas lewat WhatsApp**.

| Mau mengubah | Buka file | Cari |
| --- | --- | --- |
| Isi chat sebelum pertanyaan | `jangan-dibuka/js/dm.js` | `var PEMBUKA = [` |
| Balasan kalau pilih Boleh | `jangan-dibuka/js/dm.js` | `var SESUDAH_BOLEH = [` |
| Balasan kalau pilih Gamau | `jangan-dibuka/js/dm.js` | `var SESUDAH_GAMAU = [` |
| Nomor WhatsApp | `jangan-dibuka/js/dm.js` | `NOMOR_WA` (format 62…, tanpa + dan tanpa spasi) |
| Isi pesan WhatsApp | `jangan-dibuka/js/dm.js` | `var PESAN_WA` |
| Berapa lama bunga dilihat sebelum ajakan balas muncul | `jangan-dibuka/js/dm.js` | `JEDA_LEMBAR` (dalam milidetik, 14000 = 14 detik) |
| Berapa kali tombol Gamau kabur | `jangan-dibuka/js/dm.js` | `MAKS_KABUR` |
| Tulisan di taman bunga | `jangan-dibuka/index.html` | `Nggak seindah bunga asli` |
| Posisi, tinggi, kemiringan bunga | `jangan-dibuka/js/dm.js` | `var BUNGA = [` (`x` posisi %, `tinggi` %, `condong` miring) |
| Tulisan ajakan balas | `jangan-dibuka/index.html` | `Kalau ini bikin kamu senyum` |
| Lagu | `jangan-dibuka/aset/` | timpa `lagu.m4a`, nama file sama |

Bentuk isi chat:

```js
{ teks: 'isi pesan', jeda: 1000 },               // jeda = lama "sedang mengetik" (ms)
{ teks: 'pesan besar', besar: true, jeda: 1500 },
{ stiker: STIKER_1, jeda: 900 },                 // gambar/GIF
```

**Link dengan nama:** `domainkamu/jangan-dibuka/?nama=Rina`. Semua chat dan pesan WhatsApp-nya ikut menyebut "Rina".

**Stiker dan suara FAAH** masih diambil dari cdn.aceimg.com kalau file lokalnya belum ada. Supaya tidak bergantung pada server itu, unduh file berikut lalu taruh di `jangan-dibuka/aset/` dengan nama persis seperti di kolom kanan:

| Unduh dari | Simpan sebagai |
| --- | --- |
| https://cdn.aceimg.com/nfiR7ZhWm.png | `stiker-1.png` |
| https://cdn.aceimg.com/EgaOBa2CH.png | `stiker-2.png` |
| https://cdn.aceimg.com/FBb5HLzLV.mp3 | `faah.mp3` |

Setelah file lokal ada, web otomatis memakainya.
