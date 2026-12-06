/* dm.js — notifikasi → percakapan DM → Boleh / Gamau → taman bunga → balas lewat WhatsApp
   link personal: jangan-dibuka/?nama=Rina  → semua kalimat menyebut nama */
(function () {
  'use strict';

  /* ================= PENGATURAN ================= */
  var NOMOR_WA = '6281818647631';
  var STIKER_1 = ['aset/stiker-1.png', 'https://cdn.aceimg.com/nfiR7ZhWm.png'];  // sebelum bertanya
  var STIKER_2 = ['aset/stiker-2.png', 'https://cdn.aceimg.com/EgaOBa2CH.png'];  // setelah dijawab "boleh"
  var JEDA_LEMBAR = 14000;   // berapa lama bunga dilihat sebelum ajakan balas muncul (ms)

  /* ================= NAMA DARI LINK ================= */
  var nama = (new URLSearchParams(location.search).get('nama') || '')
    .trim().replace(/[^a-zA-ZÀ-ÿ\s.'-]/g, '').replace(/\s+/g, ' ').slice(0, 24);

  // isi percakapan. "jeda" = lama mengetik sebelum pesan muncul (ms)
  var PEMBUKA = [
    { teks: 'eh', jeda: 700 },
    { teks: nama ? nama + ', lagi sibuk nggak?' : 'lagi sibuk nggak?', jeda: 1100 },
    { teks: 'aku mau nanya sesuatu', jeda: 1200 },
    { teks: 'tapi jangan ketawa ya', jeda: 1000 },
    { stiker: STIKER_1, jeda: 900 },
    { teks: nama ? nama + ', jadi pacarku ya?' : 'jadi pacarku ya?', besar: true, jeda: 1600 }
  ];
  var SESUDAH_BOLEH = [
    { teks: 'serius?', jeda: 900 },
    { stiker: STIKER_2, jeda: 900 },
    { teks: nama ? 'makasih ya, ' + nama + '. aku senyum beneran sekarang' : 'makasih ya. aku senyum beneran sekarang', jeda: 1500 },
    { teks: 'tunggu, aku punya sesuatu buat kamu', jeda: 1300 }
  ];
  var SESUDAH_GAMAU = [
    { teks: 'FAAHHHHHH', besar: true, jeda: 300 },
    { teks: 'awokawok', jeda: 900 },
    { teks: 'yaudah, tinggal satu pilihan nih', jeda: 1200 }
  ];
  var PESAN_WA = nama
    ? 'hai bang, aku ' + nama + ' dari iniapaanbang. bunganya lucu... aku senyum dikit :)'
    : 'hai bang, aku dari iniapaanbang. bunganya lucu... aku senyum dikit :)';

  /* ================= ELEMEN ================= */
  var $ = function (id) { return document.getElementById(id); };
  var notifLayar = $('notifLayar'), dm = $('dm'), taman = $('taman');
  var daftar = $('daftarPesan'), isi = $('dmIsi'), status = $('dmStatus');
  var balasan = $('balasan'), btnBoleh = $('btnBoleh'), btnGamau = $('btnGamau');
  var lagu = $('lagu'), faah = $('suaraFaah');
  var pelan = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (nama) document.title = 'Pesan buat ' + nama + ' · iniapaan bang';

  /* ================= JAM LAYAR KUNCI ================= */
  function jam() {
    var d = new Date();
    $('jam').textContent = String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0');
    $('tanggal').textContent = d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  jam();
  setInterval(jam, 15000);

  /* ================= BUNYI ================= */
  var ctx = null;
  function bunyi(jenis) {
    try {
      var A = window.AudioContext || window.webkitAudioContext;
      ctx = ctx || new A();
      if (ctx.state === 'suspended') ctx.resume();
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      if (jenis === 'masuk') { o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(1320, t + .08); }
      else { o.frequency.setValueAtTime(600, t); o.frequency.exponentialRampToValueAtTime(420, t + .08); }
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.07, t + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t + .16);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + .18);
    } catch (e) {}
  }

  // izinkan lagu & suara FAAH diputar nanti (iPhone butuh ini di dalam ketukan)
  function bukaKunciAudio() {
    [lagu, faah].forEach(function (a) {
      try {
        a.muted = true;
        var p = a.play();
        var balik = function () { a.pause(); a.currentTime = 0; a.muted = false; };
        if (p && p.then) p.then(balik).catch(function () { a.muted = false; }); else balik();
      } catch (e) { a.muted = false; }
    });
  }

  /* ================= PESAN ================= */
  function gulirBawah() { isi.scrollTop = isi.scrollHeight; }

  function tambahPesan(p, dari) {
    var baris = document.createElement('div');
    baris.className = 'pesan ' + dari + (p.besar ? ' besar' : '') + (p.stiker ? ' stiker' : '');
    if (dari === 'dia') {
      var ava = document.createElement('img');
      ava.className = 'ava'; ava.alt = ''; ava.src = '../assets/img/profil.jpg';
      baris.appendChild(ava);
      daftar.querySelectorAll('.pesan.dia.terakhir').forEach(function (x) { x.classList.remove('terakhir'); });
      baris.classList.add('terakhir');
    }
    var g = document.createElement('div');
    g.className = 'gelembung';
    if (p.stiker) {
      var img = document.createElement('img');
      img.alt = '';
      var ke = 0;
      img.onerror = function () { ke++; if (p.stiker[ke]) img.src = p.stiker[ke]; else baris.remove(); };
      img.onload = gulirBawah;
      img.src = p.stiker[0];
      g.appendChild(img);
    } else g.textContent = p.teks;
    baris.appendChild(g);
    daftar.appendChild(baris);
    gulirBawah();
    return baris;
  }

  function mengetik() {
    var baris = document.createElement('div');
    baris.className = 'pesan dia terakhir';
    baris.innerHTML = '<img class="ava" alt="" src="../assets/img/profil.jpg"><div class="gelembung mengetik-gelembung"><i></i><i></i><i></i></div>';
    daftar.querySelectorAll('.pesan.dia.terakhir').forEach(function (x) { x.classList.remove('terakhir'); });
    daftar.appendChild(baris);
    status.textContent = 'sedang mengetik…';
    status.classList.add('mengetik');
    gulirBawah();
    return baris;
  }

  // kirim beberapa pesan "dia" berurutan, lengkap dengan indikator mengetik
  function kirimBerurutan(daftarPesan, selesai) {
    var i = 0;
    (function lanjut() {
      if (i >= daftarPesan.length) {
        status.textContent = 'Aktif sekarang';
        status.classList.remove('mengetik');
        if (selesai) selesai();
        return;
      }
      var p = daftarPesan[i++];
      var ketik = mengetik();
      setTimeout(function () {
        ketik.remove();
        tambahPesan(p, 'dia');
        bunyi('masuk');
        setTimeout(lanjut, 450);
      }, pelan ? 200 : p.jeda);
    })();
  }

  function balasKamu(teks) {
    var b = tambahPesan({ teks: teks }, 'kamu');
    bunyi('keluar');
    var lama = daftar.querySelector('.dibaca');
    if (lama) lama.remove();
    var d = document.createElement('p');
    d.className = 'dibaca';
    d.textContent = 'Terkirim';
    b.after(d);
    setTimeout(function () { d.textContent = 'Dilihat'; }, 700);
  }

  /* ================= 1. BUKA NOTIFIKASI ================= */
  $('btnBuka').addEventListener('click', function () {
    bukaKunciAudio();
    notifLayar.classList.add('pergi');
    setTimeout(function () { notifLayar.hidden = true; }, 450);
    dm.hidden = false;
    setTimeout(function () {
      kirimBerurutan(PEMBUKA, function () {
        balasan.hidden = false;
        gulirBawah();
      });
    }, 500);
  });

  /* ================= 2. GAMAU: kabur dulu, baru bisa ditangkap ================= */
  var kaburKe = 0, MAKS_KABUR = 4, sudahGamau = false;

  function kabur() {
    if (sudahGamau || kaburKe >= MAKS_KABUR) return false;
    kaburKe++;
    var area = balasan.getBoundingClientRect();
    var b = btnGamau.getBoundingClientRect();
    var maxX = Math.max(40, (area.width - b.width) / 2);
    var x = (Math.random() < .5 ? -1 : 1) * (40 + Math.random() * (maxX - 20));
    var y = -(20 + Math.random() * 90);
    btnGamau.classList.add('kabur');
    btnGamau.style.transform = 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px) rotate(' + ((Math.random() - .5) * 16).toFixed(0) + 'deg)';
    if (kaburKe === MAKS_KABUR) {
      // capek kabur, balik ke tempat semula dan pasrah
      setTimeout(function () { btnGamau.style.transform = ''; }, 900);
    }
    return true;
  }
  // di komputer: kabur saat kursor mendekat. di HP: kabur saat disentuh
  btnGamau.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') kabur(); });
  btnGamau.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' && kabur()) {
      e.preventDefault();
      btnGamau.dataset.abaikan = '1';
      setTimeout(function () { delete btnGamau.dataset.abaikan; }, 450);
    }
  });

  btnGamau.addEventListener('click', function (e) {
    if (btnGamau.dataset.abaikan) { delete btnGamau.dataset.abaikan; return; }
    if (sudahGamau) return;
    if (kaburKe < MAKS_KABUR && e.detail !== 0) { kabur(); return; }
    sudahGamau = true;
    try { faah.currentTime = 0; faah.play().catch(function () {}); } catch (er) {}
    if (navigator.vibrate) navigator.vibrate([60, 40, 90]);
    dm.classList.remove('goyang'); void dm.offsetWidth; dm.classList.add('goyang');
    btnGamau.classList.remove('kabur');
    btnGamau.classList.add('terlempar');
    btnGamau.style.transform = 'translate(260px,-320px) rotate(720deg) scale(.2)';
    setTimeout(function () { btnGamau.hidden = true; }, 700);
    balasKamu('gamau');
    btnBoleh.disabled = true;
    setTimeout(function () {
      kirimBerurutan(SESUDAH_GAMAU, function () { btnBoleh.disabled = false; btnBoleh.focus(); });
    }, 500);
  });

  /* ================= 3. BOLEH ================= */
  btnBoleh.addEventListener('click', function () {
    balasan.hidden = true;
    balasKamu('boleh');
    setTimeout(function () {
      kirimBerurutan(SESUDAH_BOLEH, function () { setTimeout(keTaman, 1400); });
    }, 700);
  });

  /* ================= 4. TAMAN BUNGA ================= */

  // rumput: helai melengkung & meruncing.
  // dibuat ringan untuk HP: rumput belakang diam, rumput depan dikelompokkan jadi beberapa
  // gerombol yang bergoyang (satu animasi per gerombol, bukan per helai)
  var NS = 'http://www.w3.org/2000/svg';

  function helai(x, h, condong, w) {
    var tx = x + condong, ty = 200 - h;
    return 'M' + (x - w / 2).toFixed(1) + ',201' +
      ' Q' + (x - w / 2 + condong * .15).toFixed(1) + ',' + (200 - h * .55).toFixed(1) + ' ' + tx.toFixed(1) + ',' + ty.toFixed(1) +
      ' Q' + (x + w / 2 + condong * .3).toFixed(1) + ',' + (200 - h * .5).toFixed(1) + ' ' + (x + w / 2).toFixed(1) + ',201 Z';
  }

  function svgRumput(lebar, warna, isiPath) {
    var id = 'g' + Math.random().toString(36).slice(2, 8);
    return '<svg viewBox="0 0 ' + lebar.toFixed(0) + ' 200" preserveAspectRatio="none">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="1" x2="0" y2="0">' +
      '<stop offset="0" stop-color="' + warna[0] + '"/><stop offset=".55" stop-color="' + warna[1] + '"/><stop offset="1" stop-color="' + warna[2] + '"/>' +
      '</linearGradient></defs><path fill="url(#' + id + ')" d="' + isiPath + '"/></svg>';
  }

  function gambarSemuaRumput() {
    var bel = $('rumputBelakang'), dep = $('rumputDepan');

    // --- belakang: satu gambar diam, helai jarang & tinggi ---
    var rb = bel.getBoundingClientRect();
    var Wb = Math.max(200, 200 * rb.width / Math.max(1, rb.height));
    var nb = Math.round(16 * Wb / 400), d = '';
    for (var i = 0; i < nb; i++) {
      var x = (i + .2 + Math.random() * .6) / nb * Wb;
      var h = 90 + Math.random() * 95;
      d += helai(x, h, (Math.random() - .5) * 60, 4 + Math.random() * 3);
    }
    bel.innerHTML = svgRumput(Wb, ['#0a1f12', '#173f26', '#2c5e33'], d);

    // --- depan: beberapa gerombol yang bergoyang ---
    var rd = dep.getBoundingClientRect();
    var Wd = Math.max(200, 200 * rd.width / Math.max(1, rd.height));
    var jumlahGerombol = Math.max(5, Math.round(Wd / 90));
    var lebarG = Wd / jumlahGerombol;
    dep.innerHTML = '';
    for (var g = 0; g < jumlahGerombol; g++) {
      var helaiPerG = 4 + Math.floor(Math.random() * 3);
      var dg = '';
      for (var k = 0; k < helaiPerG; k++) {
        var xg = lebarG * (.1 + .8 * (k + Math.random() * .7) / helaiPerG);
        dg += helai(xg, 70 + Math.random() * 110, (Math.random() - .5) * 46, 4 + Math.random() * 3.5);
      }
      var luar = document.createElement('div');
      luar.className = 'rumpun';
      luar.style.left = (g * lebarG / Wd * 100).toFixed(2) + '%';
      luar.style.width = (lebarG / Wd * 100).toFixed(2) + '%';
      luar.style.setProperty('--t', (1 + Math.random() * 1.4).toFixed(2) + 's');
      var dalam = document.createElement('div');
      dalam.className = 'rumpun-goyang';
      dalam.style.setProperty('--d', (3 + Math.random() * 2.5).toFixed(2) + 's');
      dalam.style.setProperty('--g', (-Math.random() * 4).toFixed(2) + 's');
      dalam.style.setProperty('--a', (2 + Math.random() * 3).toFixed(1) + 'deg');
      dalam.innerHTML = svgRumput(lebarG, ['#14401f', '#2e8b57', '#8bc34a'], dg);
      luar.appendChild(dalam);
      dep.appendChild(luar);
    }
  }
  var tundaUkur;
  window.addEventListener('resize', function () {
    if (taman.hidden) return;
    clearTimeout(tundaUkur);
    tundaUkur = setTimeout(gambarSemuaRumput, 250);
  });

  function keTaman() {
    taman.hidden = false;
    gambarSemuaRumput();   // setelah taman tampil, supaya ukuran layarnya terbaca
    requestAnimationFrame(function () { requestAnimationFrame(function () { taman.classList.add('muncul'); }); });
    dm.classList.add('pergi');
    setTimeout(function () { dm.hidden = true; }, 600);
    lagu.volume = 1;
    var p = lagu.play();
    if (p && p.catch) p.catch(function () {
      var sekali = function () { lagu.play().catch(function () {}); document.removeEventListener('pointerdown', sekali); };
      document.addEventListener('pointerdown', sekali);
    });
    setTimeout(tampilLembar, JEDA_LEMBAR);
  }

  function tampilLembar() {
    if (nama) $('lembarJudul').textContent = 'Boleh jujur, ' + nama + '?';
    $('lembar').hidden = false;
    $('btnWa').focus({ preventScroll: true });
  }

  $('btnWa').href = 'https://wa.me/' + NOMOR_WA + '?text=' + encodeURIComponent(PESAN_WA);
  $('btnLihat').addEventListener('click', function () {
    $('lembar').hidden = true;
    setTimeout(tampilLembar, JEDA_LEMBAR);
  });

  $('btnSuara').addEventListener('click', function () {
    lagu.muted = !lagu.muted;
    this.classList.toggle('bisu', lagu.muted);
    this.setAttribute('aria-label', lagu.muted ? 'Nyalakan musik' : 'Bisukan musik');
  });

  document.addEventListener('contextmenu', function (e) { if (e.target.tagName === 'IMG') e.preventDefault(); });
})();
