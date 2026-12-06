# iniapaan bang · @mzacky19

Situs kanal bergaya platform video: latar hitam, aksen oranye, profil kanal, kumpulan video/musik/tautan, halaman tonton lengkap dengan komentar.

Bisa dibuka langsung dari `index.html`, tapi untuk hasil terbaik unggah ke hosting (Cloudflare Pages, Netlify, GitHub Pages, dan sejenisnya).

## Alur

1. **Konfirmasi umur 13+**: pengunjung memilih **Udah, masuk** atau **Belum**. Kalau pilih Belum, muncul tulisan "Oke, balik lagi nanti ya." dan tetap di halaman itu.
2. **Intro**: `assets/video/intro.mp4` langsung diputar dengan suara. Klik "Udah, masuk" tadi yang membuat browser mengizinkan suara. Tidak ada tombol lewati.
3. **Transisi**: kotak oranye "bang" di akhir intro membesar menutupi layar, lalu beranda muncul.
4. **Beranda**: profil kanal (foto, centang oranye, jumlah pengikut, tombol Ikuti), filter Semua / Video / Musik / Tautan, dan pencarian.
5. **Halaman tonton**: pemutar, Suka, Bagikan, deskripsi (Selengkapnya/Sembunyikan), komentar, dan daftar Berikutnya.

Konfirmasi usia dan intro hanya muncul sekali per sesi. Kalau halaman di-refresh, pengunjung langsung masuk ke beranda.

## Isi

| Judul | Jenis | Keterangan |
| --- | --- | --- |
| Buat kamu yang hari ini ulang tahun | Tautan | halaman ucapan ulang tahun |
| jangan_dibuka | Tautan | — |
| Teman Begadang (Audio) | Musik | spektrum bergerak mengikuti lagu |
| Sean O'Pry Snapping Fingers | Video | `assets/video/sean-opry-snapping-fingers.mp4` |
| GTA VI Ngawi City #JMK48 | Video | `assets/video/gta-vi-ngawi-city.mp4` |
| Baki Prisoners Meme #JMK48 | Video | `assets/video/baki-prisoners-meme.mp4` |

Alamat tujuan kedua tautan tidak ditampilkan di halaman dan disimpan tersandi di `js/data.js`. Tombolnya cukup bertuliskan **Kunjungi**.

## Pemutar

- Klik di bagian mana saja pada layar untuk putar atau jeda. Klik dua kali untuk layar penuh (khusus video).
- Pintasan keyboard: **Spasi / K** putar-jeda, **← →** mundur/maju 5 detik, **M** bisukan, **F** layar penuh, **Esc** kembali.
- **Kembali** (termasuk tombol back di HP) selalu langsung ke beranda, berapa pun video yang sudah dibuka lewat Berikutnya.

## Spektrum musik

- Kalau file lagu ditaruh di **`assets/audio/teman-begadang.mp3`** dan situsnya sudah online (http/https), spektrum membaca frekuensi lagu secara langsung.
- Kalau file itu tidak ada, lagu diputar dari server lama (cdn.aceimg.com). Browser tidak mengizinkan situs membaca data audio dari server lain, jadi spektrum memakai gerakan simulasi yang tetap halus dan ikut play/pause/volume.

**Saran:** unduh mp3-nya dan taruh di `assets/audio/`. Selain spektrumnya jadi asli, lagu juga tidak ikut mati kalau server lama tutup.

## Mengubah isi

Panduan lengkap langkah demi langkah ada di **`PANDUAN.md`**. Ringkasnya:


Semua isi ada di **`js/data.js`**:

- `IAB.kanal`: nama, handle, foto, jumlah pengikut, bio.
- `IAB.konten`: daftar konten. Tiap konten punya judul, views, waktu, jumlah suka, deskripsi (per paragraf), dan komentar.
- Membuat sandi untuk tautan baru: buka situs, tekan F12 → Console, lalu ketik `IAB.sandi('https://alamat-baru.com')`. Salin hasilnya ke kolom `tujuan`.
- Foto profil: ganti `assets/img/profil.jpg` (persegi, minimal 320×320).

Avatar di komentar memakai DiceBear (pustaka avatar open source, gambar ilustrasi, bukan foto orang). Kalau gagal dimuat, avatar otomatis diganti huruf awal nama.

## Struktur

```
index.html             halaman utama iniapaan bang
css/                   dasar · gerbang · beranda · tonton
js/                    data (SEMUA ISI) · pemutar · tonton · beranda · gerbang
assets/
  video/               intro + 3 video
  img/                 profil, poster video, thumbnail, favicon
  audio/               (opsional) teman-begadang.mp3
hbd/                   ucapan ulang tahun: isi nama & foto → tiup lilin → cerita
jangan-dibuka/         DM dari mzacky19: Boleh / Gamau → taman bunga → WhatsApp
functions/api/         penyimpan nama + foto untuk link ulang tahun (Cloudflare KV)
PANDUAN.md             cara mengubah semua isi, langkah demi langkah
```

## Catatan

Komentar yang diketik pengunjung hanya tersimpan di perangkat mereka sendiri (localStorage). Supaya bisa dilihat semua orang, perlu ditambah backend.
