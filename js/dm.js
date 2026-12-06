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

  // gambar rumput: tiap helai melengkung & meruncing, panjang dan arah berbeda,
  // tumbuh bergiliran lalu bergoyang dengan irama masing-masing
  function buatRumput(svg, kepadatan, tinggiMin, tinggiMaks, gelap, tundaAwal) {
    var NS = 'http://www.w3.org/2000/svg';
    var id = svg.id + 'Warna';
    // lebar gambar menyesuaikan bentuk layar, jadi tinggi rumput selalu ikut tinggi layar
    var r = svg.getBoundingClientRect();
    var W = Math.max(200, Math.round(200 * r.width / Math.max(1, r.height)));
    var c = W / 2;
    svg.setAttribute('viewBox', '0 0 ' + W + ' 200');
    var jumlah = Math.round(kepadatan * W / 400);
    svg.innerHTML =
      '<defs><linearGradient id="' + id + '" x1="0" y1="1" x2="0" y2="0">' +
        '<stop offset="0" stop-color="' + (gelap ? '#0d2a18' : '#14401f') + '"/>' +
        '<stop offset=".55" stop-color="' + (gelap ? '#1f5a34' : '#2e8b57') + '"/>' +
        '<stop offset="1" stop-color="' + (gelap ? '#4f8a3a' : '#9ccc65') + '"/>' +
      '</linearGradient></defs>';
    for (var i = 0; i < jumlah; i++) {
      var x = (i + Math.random() * .9) / jumlah * W;
      var tengah = 1 - Math.min(1, Math.abs(x - c) / Math.max(200, c));
      var h = tinggiMin + (tinggiMaks - tinggiMin) * (Math.random() * .65 + tengah * .35);
      var w = 3 + Math.random() * 4.5;
      var condong = (Math.random() - .5) * 2 * (16 + h * .22) + (x < c ? -5 : 5);
      var tx = x + condong, ty = 200 - h;
      var d = 'M' + (x - w / 2).toFixed(1) + ',201' +
        ' Q' + (x - w / 2 + condong * .15).toFixed(1) + ',' + (200 - h * .55).toFixed(1) + ' ' + tx.toFixed(1) + ',' + ty.toFixed(1) +
        ' Q' + (x + w / 2 + condong * .3).toFixed(1) + ',' + (200 - h * .5).toFixed(1) + ' ' + (x + w / 2).toFixed(1) + ',201 Z';
      var gTumbuh = document.createElementNS(NS, 'g');
      gTumbuh.setAttribute('class', 'tumbuh');
      gTumbuh.style.setProperty('--t', (tundaAwal + Math.random() * 1.8).toFixed(2) + 's');
      var gGoyang = document.createElementNS(NS, 'g');
      gGoyang.setAttribute('class', 'goyang');
      gGoyang.style.setProperty('--d', (2.8 + Math.random() * 2.6).toFixed(2) + 's');
      gGoyang.style.setProperty('--g', (-Math.random() * 4).toFixed(2) + 's');
      gGoyang.style.setProperty('--a', (1.5 + Math.random() * 3.5).toFixed(1) + 'deg');
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d);
      path.setAttribute('fill', 'url(#' + id + ')');
      gGoyang.appendChild(path);
      gTumbuh.appendChild(gGoyang);
      svg.appendChild(gTumbuh);
    }
  }

  function gambarSemuaRumput(tunda) {
    buatRumput($('rumputBelakang'), 70, 60, 175, true, tunda ? 0.6 : 0);
    buatRumput($('rumputDepan'), 85, 28, 95, false, tunda ? 1.2 : 0);
  }
  var tundaUkur;
  window.addEventListener('resize', function () {
    if (taman.hidden) return;
    clearTimeout(tundaUkur);
    tundaUkur = setTimeout(function () { gambarSemuaRumput(false); }, 250);
  });

  function keTaman() {
    taman.hidden = false;
    gambarSemuaRumput(true);   // setelah taman tampil, supaya ukuran layarnya terbaca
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
