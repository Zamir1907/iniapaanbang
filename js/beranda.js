/* beranda.js — profil kanal, tombol Ikuti, grid kartu, filter, pencarian, toast */
window.IAB = window.IAB || {};

(function (IAB) {
  'use strict';

  var grid = document.getElementById('grid');
  var kosong = document.getElementById('kosong');
  var judulBagian = document.getElementById('judulBagian');
  var tab = document.getElementById('tab');
  var formCari = document.getElementById('formCari');
  var inputCari = document.getElementById('inputCari');
  var toastEl = document.getElementById('toast');
  var filter = 'semua', kataCari = '';
  var NAMA_TAB = { semua: 'Populer', video: 'Video', audio: 'Musik', tautan: 'Tautan' };

  /* ---------- toast ---------- */
  var timerToast;
  IAB.toast = function (teks) {
    toastEl.textContent = teks;
    toastEl.classList.add('muncul');
    clearTimeout(timerToast);
    timerToast = setTimeout(function () { toastEl.classList.remove('muncul'); }, 2400);
  };

  /* ---------- profil kanal ---------- */
  document.getElementById('profilHandle').textContent = IAB.kanal.handle;
  document.getElementById('profilPengikut').textContent = IAB.kanal.pengikut + ' pengikut';
  document.getElementById('profilJumlah').textContent = IAB.konten.length + ' konten';
  document.getElementById('profilBio').textContent = IAB.kanal.bio;
  var tahun = document.getElementById('tahun');
  if (tahun) tahun.textContent = new Date().getFullYear();

  // status Ikuti dipakai bersama oleh tombol di beranda & halaman tonton
  function ikut() { try { return localStorage.getItem('iab-ikuti') === '1'; } catch (e) { return false; } }
  function aturTombolIkuti(b) {
    var on = ikut();
    b.textContent = on ? 'Mengikuti' : 'Ikuti';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function semuaTombolIkuti() { document.querySelectorAll('.tombol-ikuti').forEach(aturTombolIkuti); }
  function klikIkuti() {
    var on = !ikut();
    try { localStorage.setItem('iab-ikuti', on ? '1' : '0'); } catch (e) {}
    semuaTombolIkuti();
    IAB.toast(on ? 'Kamu sekarang mengikuti ' + IAB.kanal.handle : 'Berhenti mengikuti ' + IAB.kanal.handle);
  }
  IAB.tombolIkuti = function () {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tombol tombol-putih tombol-ikuti';
    b.addEventListener('click', klikIkuti);
    aturTombolIkuti(b);
    return b;
  };
  var btnIkuti = document.getElementById('btnIkuti');
  btnIkuti.addEventListener('click', klikIkuti);
  aturTombolIkuti(btnIkuti);

  /* ---------- thumbnail (dipakai juga di "Berikutnya") ---------- */
  IAB.buatThumb = function (k) {
    var t = document.createElement('div');
    t.className = 'thumb';
    var img = document.createElement('img');
    img.src = k.thumb;
    img.alt = '';
    img.loading = 'lazy';
    t.appendChild(img);
    if (k.jenis === 'audio') {
      var la = document.createElement('span');
      la.className = 'lencana lencana-audio';
      la.textContent = 'Musik';
      t.appendChild(la);
    }
    var d = document.createElement('span');
    d.className = 'durasi';
    d.dataset.durasi = k.id;
    d.textContent = k.durasi || '—';
    t.appendChild(d);
    return t;
  };

  /* ---------- kartu ---------- */
  function buatKartu(k, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'kartu';
    b.dataset.id = k.id;
    b.style.setProperty('--i', i);
    b.setAttribute('aria-label', k.judul + ', ' + k.viewsSingkat + ' x ditonton');
    b.appendChild(IAB.buatThumb(k));
    var meta = document.createElement('div');
    meta.className = 'meta';
    var foto = document.createElement('img');
    foto.className = 'avatar-foto';
    foto.src = IAB.kanal.foto;
    foto.alt = '';
    meta.appendChild(foto);
    var teks = document.createElement('div');
    teks.className = 'meta-teks';
    var judul = document.createElement('p');
    judul.className = 'meta-judul';
    judul.textContent = k.judul;
    var sub = document.createElement('p');
    sub.className = 'meta-sub';
    sub.textContent = IAB.kanal.nama;
    var c = document.createElement('span');
    c.className = 'centang-oranye';
    sub.appendChild(c);
    sub.appendChild(document.createElement('br'));
    sub.appendChild(document.createTextNode(k.viewsSingkat + ' x ditonton · ' + k.waktu));
    teks.appendChild(judul);
    teks.appendChild(sub);
    meta.appendChild(teks);
    b.appendChild(meta);
    b.addEventListener('click', function () { IAB.bukaKonten(k.id); });
    return b;
  }

  function cocok(k) {
    if (filter !== 'semua' && k.jenis !== filter) return false;
    if (kataCari) {
      var teks = (k.judul + ' ' + (k.deskripsi || []).join(' ')).toLowerCase();
      if (teks.indexOf(kataCari) === -1) return false;
    }
    return true;
  }

  function gambar() {
    grid.innerHTML = '';
    var tampil = IAB.konten.filter(cocok);
    tampil.forEach(function (k, i) { grid.appendChild(buatKartu(k, i)); });
    kosong.hidden = tampil.length > 0;
    judulBagian.textContent = kataCari ? 'Hasil untuk "' + kataCari + '"' : NAMA_TAB[filter];
  }

  tab.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    tab.querySelectorAll('button').forEach(function (x) { x.classList.toggle('aktif', x === b); });
    filter = b.dataset.filter;
    gambar();
  });
  formCari.addEventListener('submit', function (e) {
    e.preventDefault();
    kataCari = inputCari.value.trim().toLowerCase();
    gambar();
    inputCari.blur();
  });
  inputCari.addEventListener('input', function () {
    if (!inputCari.value) { kataCari = ''; gambar(); }
  });
  document.getElementById('logoBeranda').addEventListener('click', function (e) {
    e.preventDefault();
    inputCari.value = ''; kataCari = '';
    tab.querySelector('[data-filter="semua"]').click();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ambil durasi musik langsung dari file-nya
  IAB.konten.forEach(function (k) {
    if (k.jenis !== 'audio' || k.durasi) return;
    var a = new Audio();
    a.preload = 'metadata';
    a.addEventListener('loadedmetadata', function () {
      if (!isFinite(a.duration)) return;
      k.durasi = IAB.jam(a.duration);
      document.querySelectorAll('[data-durasi="' + k.id + '"]').forEach(function (d) { d.textContent = k.durasi; });
      a.removeAttribute('src');
    });
    a.src = k.src;
  });

  gambar();
})(window.IAB);
