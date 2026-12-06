/* hbd.js — ucapan ulang tahun
   alur: siapkan (nama + foto, opsional) → tiup lilin (tap / usap / mikrofon) → cerita + musik
   link personal: hbd/?untuk=Nama  → nama langsung terisi */
(function () {
  'use strict';

  /* ================= PENGATURAN ================= */
  var JUMLAH_LILIN = 5;
  var FOTO_DEFAULT = 'img/nasi-goreng.jpg';
  var SAPAAN_DENGAN_NAMA = 'Namamu unik, sama seperti dirimu. Dan hari ini, semesta sedang merayakannya.';
  var SAPAAN_TANPA_NAMA = 'Ada satu hari dalam setahun yang diam-diam jadi milikmu. Hari ini salah satunya.';

  /* ================= ELEMEN ================= */
  var $ = function (id) { return document.getElementById(id); };
  var siapkan = $('siapkan'), lilin = $('lilin'), cerita = $('cerita'), akhir = $('akhir');
  var inputNama = $('inputNama'), judulUntuk = $('judulUntuk');
  var inputFoto = $('inputFoto'), pratinjau = $('pratinjauFoto'), hapusFoto = $('hapusFoto'), catatanFoto = $('catatanFoto');
  var deret = $('deretLilin'), lilinJudul = $('lilinJudul'), lilinSub = $('lilinSub');
  var btnMic = $('btnMic'), meter = $('meter'), meterIsi = $('meterIsi'), lilinCatatan = $('lilinCatatan');
  var musik = $('bgMusic'), btnSuara = $('btnSuara');
  var fotoDipilih = null, tl = null, ceritaMulai = false;

  /* ================= UTIL ================= */
  var timerToast;
  function toast(t) {
    var el = $('toast');
    el.textContent = t;
    el.classList.add('muncul');
    clearTimeout(timerToast);
    timerToast = setTimeout(function () { el.classList.remove('muncul'); }, 2600);
  }

  function dialog(judul, isiNode, tombol) {
    var d = $('dialog'), isi = $('dialogIsi'), bar = $('dialogTombol');
    $('dialogJudul').textContent = judul;
    isi.innerHTML = '';
    if (typeof isiNode === 'string') isi.textContent = isiNode; else isi.appendChild(isiNode);
    bar.innerHTML = '';
    (tombol || [{ teks: 'Tutup', utama: true }]).forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tombol tombol-kecil ' + (t.utama ? 'tombol-oranye' : 'tombol-garis');
      b.textContent = t.teks;
      b.addEventListener('click', function () {
        var tetap = t.aksi && t.aksi() === false;
        if (!tetap) d.hidden = true;
      });
      bar.appendChild(b);
    });
    d.hidden = false;
    var f = isi.querySelector('input') || bar.lastChild;
    setTimeout(function () { f && f.focus(); }, 30);
  }
  $('dialog').addEventListener('click', function (e) { if (e.target.id === 'dialog') e.currentTarget.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('dialog').hidden = true; });

  /* ================= 1. SIAPKAN ================= */
  var param = new URLSearchParams(location.search);
  var namaLink = (param.get('untuk') || '').trim().slice(0, 24);
  if (namaLink) inputNama.value = namaLink;

  function namaSekarang() { return inputNama.value.trim().replace(/\s+/g, ' ').slice(0, 24); }
  function perbaruiJudul() {
    var n = namaSekarang();
    judulUntuk.textContent = n ? 'buat ' + n : 'buat kamu';
  }
  inputNama.addEventListener('input', perbaruiJudul);
  inputNama.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('btnLanjut').click(); });
  perbaruiJudul();

  // foto: dikecilkan dulu supaya ringan, tidak diunggah ke mana pun
  inputFoto.addEventListener('change', function () {
    var f = inputFoto.files && inputFoto.files[0];
    if (!f) return;
    if (!/^image\//.test(f.type)) { toast('File itu bukan gambar.'); return; }
    var url = URL.createObjectURL(f);
    var img = new Image();
    img.onload = function () {
      var sisi = Math.min(img.naturalWidth, img.naturalHeight);
      var ukuran = Math.min(640, sisi);
      var cv = document.createElement('canvas');
      cv.width = cv.height = ukuran;
      cv.getContext('2d').drawImage(img, (img.naturalWidth - sisi) / 2, (img.naturalHeight - sisi) / 2, sisi, sisi, 0, 0, ukuran, ukuran);
      fotoDipilih = cv.toDataURL('image/jpeg', .88);
      pratinjau.src = fotoDipilih;
      hapusFoto.hidden = false;
      catatanFoto.textContent = 'Foto ini yang muncul di akhir.';
      URL.revokeObjectURL(url);
    };
    img.onerror = function () { toast('Foto tidak bisa dibuka. Coba foto lain.'); URL.revokeObjectURL(url); };
    img.src = url;
  });
  hapusFoto.addEventListener('click', function () {
    fotoDipilih = null;
    inputFoto.value = '';
    pratinjau.src = FOTO_DEFAULT;
    hapusFoto.hidden = true;
    catatanFoto.textContent = 'Kalau dilewati, pakai foto default.';
  });

  // "membuka kunci" audio di dalam klik, supaya musik boleh diputar nanti setelah lilin padam (penting di iPhone)
  function bukaKunciAudio() {
    try {
      musik.muted = true;
      var p = musik.play();
      if (p && p.then) p.then(function () { musik.pause(); musik.currentTime = 0; musik.muted = false; }).catch(function () { musik.muted = false; });
      else { musik.pause(); musik.muted = false; }
    } catch (e) { musik.muted = false; }
  }

  $('btnLanjut').addEventListener('click', function () {
    bukaKunciAudio();
    var n = namaSekarang();
    $('name').textContent = n || 'Kamu';
    $('greetingText').textContent = n ? SAPAAN_DENGAN_NAMA : SAPAAN_TANPA_NAMA;
    $('imagePath').src = fotoDipilih || FOTO_DEFAULT;
    if (n) document.title = 'Selamat Ulang Tahun, ' + n + ' · iniapaan bang';
    siapkan.classList.add('pergi');
    setTimeout(function () { siapkan.hidden = true; }, 500);
    lilin.hidden = false;
    buatLilin();
  });

  /* ================= 2. LILIN ================= */
  var batang = [], sisa = 0;

  function buatLilin() {
    deret.innerHTML = '';
    batang = [];
    for (var i = 0; i < JUMLAH_LILIN; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'batang';
      b.setAttribute('aria-label', 'Lilin ' + (i + 1));
      var api = document.createElement('span');
      api.className = 'api';
      api.style.setProperty('--tunda', (-Math.random()).toFixed(2) + 's');
      b.appendChild(api);
      deret.appendChild(b);
      batang.push(b);
    }
    sisa = JUMLAH_LILIN;
  }

  function padamkan(b) {
    if (!b || b.classList.contains('padam')) return;
    b.classList.add('padam');
    b.setAttribute('aria-label', 'Lilin padam');
    for (var i = 0; i < 3; i++) {
      var a = document.createElement('span');
      a.className = 'asap';
      a.style.setProperty('--x', ((Math.random() - .5) * 30).toFixed(0) + 'px');
      a.style.animationDelay = (i * .18) + 's';
      b.appendChild(a);
      setTimeout(a.remove.bind(a), 2200);
    }
    if (navigator.vibrate) navigator.vibrate(12);
    sisa--;
    if (sisa === 2) lilinSub.textContent = 'Dikit lagi.';
    if (sisa === 0) semuaPadam();
  }

  // tap satu-satu, atau tekan lalu usap melewati beberapa lilin
  var mengusap = false;
  deret.addEventListener('pointerdown', function (e) {
    mengusap = true;
    var b = e.target.closest('.batang');
    if (b) padamkan(b);
  });
  window.addEventListener('pointermove', function (e) {
    if (!mengusap) return;
    var el = document.elementFromPoint(e.clientX, e.clientY);
    var b = el && el.closest && el.closest('.batang');
    if (b) padamkan(b);
  });
  window.addEventListener('pointerup', function () { mengusap = false; });
  deret.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('batang')) { e.preventDefault(); padamkan(e.target); }
  });

  /* ---------- mikrofon: deteksi tiupan ---------- */
  var mic = null;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    btnMic.hidden = true;
  }

  btnMic.addEventListener('click', function () {
    if (mic) { hentikanMic(); return; }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .then(mulaiMic)
      .catch(function () { toast('Mikrofon tidak tersedia. Tap lilinnya saja.'); });
  });

  function mulaiMic(stream) {
    var A = window.AudioContext || window.webkitAudioContext;
    var ctx = new A();
    var an = ctx.createAnalyser();
    an.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(an);
    var buf = new Float32Array(an.fftSize);
    var dasar = 0, sampel = 0, mulai = performance.now(), sejak = 0, terakhirPadam = 0, rf;
    mic = { stream: stream, ctx: ctx, berhenti: function () { cancelAnimationFrame(rf); } };
    btnMic.classList.add('aktif');
    btnMic.lastChild.textContent = ' Berhenti pakai mikrofon';
    meter.hidden = false;
    lilinSub.textContent = 'Sekarang tiup ke arah mikrofon.';

    (function baca(now) {
      an.getFloatTimeDomainData(buf);
      var jum = 0;
      for (var i = 0; i < buf.length; i++) jum += buf[i] * buf[i];
      var rms = Math.sqrt(jum / buf.length);

      // 0,6 detik pertama dipakai mengukur suara sekitar
      if (now - mulai < 600) { dasar = (dasar * sampel + rms) / (sampel + 1); sampel++; }
      var batas = Math.max(dasar * 3.2, 0.05);
      var kuat = Math.min(1, Math.max(0, (rms - dasar) / (batas * 2.2 - dasar)));
      meterIsi.style.width = Math.round(kuat * 100) + '%';

      // api ikut condong saat ditiup
      batang.forEach(function (b, idx) {
        if (b.classList.contains('padam')) return;
        var api = b.firstChild;
        api.style.setProperty('--miring', (kuat * (18 + idx * 2)).toFixed(1));
        api.style.setProperty('--tinggi', (1 - kuat * .35).toFixed(2));
      });

      if (now - mulai > 600 && rms > batas) {
        if (!sejak) sejak = now;
        // tiupan yang bertahan > 150 ms memadamkan lilin satu per satu
        if (now - sejak > 150 && now - terakhirPadam > 230) {
          var nyala = batang.filter(function (b) { return !b.classList.contains('padam'); });
          if (nyala.length) padamkan(nyala[Math.floor(Math.random() * nyala.length)]);
          terakhirPadam = now;
        }
      } else sejak = 0;

      if (sisa > 0 && mic) rf = requestAnimationFrame(baca);
    })(performance.now());
  }

  function hentikanMic() {
    if (!mic) return;
    mic.berhenti();
    mic.stream.getTracks().forEach(function (t) { t.stop(); });
    try { mic.ctx.close(); } catch (e) {}
    mic = null;
    btnMic.classList.remove('aktif');
    btnMic.lastChild.textContent = ' Tiup pakai mikrofon';
    meter.hidden = true;
  }

  function semuaPadam() {
    hentikanMic();
    lilinJudul.textContent = 'Yeay!';
    lilinSub.textContent = 'Semoga semua yang kamu harapkan tadi terkabul.';
    setTimeout(function () {
      lilin.classList.add('pergi');
      setTimeout(function () { lilin.hidden = true; }, 500);
      mulaiCerita();
    }, 1600);
  }

  /* ================= 3. CERITA ================= */
  function putarMusik() {
    musik.volume = 1;
    var p = musik.play();
    if (p && p.catch) p.catch(function () {
      // kalau browser masih menahan, musik mulai di sentuhan berikutnya
      var sekali = function () { musik.play().catch(function () {}); document.removeEventListener('pointerdown', sekali); };
      document.addEventListener('pointerdown', sekali);
    });
    btnSuara.hidden = false;
  }

  btnSuara.addEventListener('click', function () {
    musik.muted = !musik.muted;
    btnSuara.classList.toggle('bisu', musik.muted);
    btnSuara.setAttribute('aria-label', musik.muted ? 'Nyalakan musik' : 'Bisukan musik');
  });

  // pecah teks jadi huruf per huruf untuk animasi.
  // kunciSpasi = true dipakai untuk judul pendek (HAPPY BIRTHDAY) yang hurufnya inline-block;
  // paragraf biasa tetap memakai spasi normal supaya bisa turun baris dan tidak keluar kotak.
  function pecahHuruf(el, kunciSpasi) {
    if (!el || el.dataset.dipecah) return;
    el.innerHTML = el.textContent.trim().split('').map(function (c) {
      if (c === ' ') return kunciSpasi ? '<span>&nbsp;</span>' : ' ';
      return '<span>' + c.replace('&', '&amp;').replace('<', '&lt;') + '</span>';
    }).join('');
    el.dataset.dipecah = '1';
  }

  // cegah satu kata tertinggal sendirian di baris terakhir:
  // dua kata terakhir tiap baris teks digabung dengan spasi-tak-putus
  function rapikanBaris() {
    var sasaran = document.querySelectorAll('.two, .three p, .five p, .wish h5, .dialog-kotak p');
    sasaran.forEach(function (el) {
      var teks = [];
      var jalan = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (jalan.nextNode()) teks.push(jalan.currentNode);
      teks.forEach(function (t) {
        t.nodeValue = t.nodeValue.replace(/ ([^ \n]+)(\s*)$/, '\u00a0$1$2');
      });
    });
  }

  function buatTimeline() {
    pecahHuruf(document.querySelector('.hbd-chatbox'), false);
    pecahHuruf(document.querySelector('.wish-hbd'), true);
    rapikanBaris();

    var masuk = { opacity: 0, x: -40, rotation: -3, ease: Power3.easeOut };
    var keluar = { opacity: 0, x: 40, rotation: 2, ease: Power2.easeIn };

    tl = new TimelineMax({ paused: true, onComplete: selesai });
    tl.to('.container', 0.6, { visibility: 'visible' })
      .from('.one', 1.0, { opacity: 0, y: 30, ease: Power3.easeOut })
      .from('.two', 0.8, { opacity: 0, y: 20, ease: Power2.easeOut }, '-=0.3')
      .to('.one', 0.8, { opacity: 0, y: -20, ease: Power2.easeIn }, '+=3.2')
      .to('.two', 0.7, { opacity: 0, y: -15, ease: Power2.easeIn }, '-=0.5')
      .from('.three', 1.0, { opacity: 0, y: 15, scale: .9, ease: Back.easeOut.config(1.4) })
      .to('.three', 0.8, { opacity: 0, y: -15, ease: Power2.easeIn }, '+=3.0')
      .from('.four', 0.8, { scale: 0.5, opacity: 0, ease: Back.easeOut.config(1.5) })
      .from('.fake-btn', 0.4, { scale: 0.5, opacity: 0, ease: Back.easeOut.config(1.5) })
      .staggerTo('.hbd-chatbox span', 1.5, { visibility: 'visible' }, 0.05)
      .to('.fake-btn', 0.15, { backgroundColor: '#fe9000', color: '#000', onComplete: function () { $('wishButton').classList.add('siap'); } }, '+=1.5')
      .to('.four', 0.6, { scale: 0.3, opacity: 0, y: -100, ease: Power3.easeIn }, '+=1.2')
      .from('.idea-1', 0.7, masuk).to('.idea-1', 0.7, keluar, '+=2.8')
      .from('.idea-2', 0.7, masuk).to('.idea-2', 0.7, keluar, '+=2.8')
      .from('.idea-3', 0.7, masuk)
      .to('.idea-3 strong', 0.6, { backgroundSize: '100% 100%', color: '#000', ease: Power2.easeOut })
      .to('.idea-3', 0.7, keluar, '+=2.8')
      .from('.idea-4', 0.7, masuk).to('.idea-4', 0.7, keluar, '+=2.0')
      .from('.idea-5', 0.8, { opacity: 0, rotationX: 90, y: 60, transformOrigin: '50% 100%', ease: Back.easeOut.config(1.5) }, '+=0.6')
      .to('.idea-5 span', 0.7, { rotation: 90, x: 8, ease: Power2.easeOut }, '+=1.4')
      .to('.idea-5', 0.7, { opacity: 0, scale: 0.2, ease: Power3.easeIn }, '+=2.0')
      .staggerFrom('.idea-6 span', 0.7, { scale: 1.5, opacity: 0, y: -20, rotation: 8, ease: Expo.easeOut }, 0.15)
      .staggerTo('.idea-6 span', 0.6, { scale: 0.8, opacity: 0, y: 20, rotation: -5, ease: Power3.easeIn }, 0.1, '+=2.5')
      .staggerFromTo('.ballons img', 2.5, { opacity: 0.9, y: 1400 }, { opacity: 1, y: -1000 }, 0.2)
      .from('.profile-picture', 0.7, { scale: 2.2, opacity: 0, x: 20, y: -20, rotationZ: -30, ease: Back.easeOut.config(1.2) }, '-=2')
      .from('.hat', 1.0, { y: -250, rotation: 720, scale: 0.3, opacity: 0, ease: Elastic.easeOut.config(1, 0.6) })
      .to('.hat', 0.3, { rotation: -22, ease: Power2.easeOut }, '-=0.1')
      .staggerFrom('.wish-hbd span', 0.7, { opacity: 0, y: -50, rotation: 150, skewX: '30deg', ease: Elastic.easeOut.config(1, 0.5) }, 0.08)
      .staggerFromTo('.wish-hbd span', 0.7, { scale: 1.4, rotationY: 150 }, { scale: 1, rotationY: 0, color: '#fe9000', ease: Expo.easeOut }, 0.08, 'pesta')
      .from('.wish h5', 0.6, { opacity: 0, y: 12, ease: Power2.easeOut }, 'pesta')
      .set('.eight svg', { visibility: 'visible' })
      .staggerFromTo('.eight svg', 1.5, { opacity: 1, scale: 1, immediateRender: false }, { opacity: 0, scale: 35, ease: Power2.easeOut }, 0.3);
  }

  function selesai() { akhir.hidden = false; }

  function mulaiCerita() {
    if (ceritaMulai) return;
    ceritaMulai = true;
    putarMusik();
    if (!window.TimelineMax) {
      // animasi gagal dimuat (misalnya offline): langsung tampilkan bagian akhir
      cerita.style.visibility = 'visible';
      document.querySelectorAll('.container > div:not(.six)').forEach(function (d) { d.style.display = 'none'; });
      selesai();
      return;
    }
    buatTimeline();
    tl.play(0);
  }

  /* ================= TOMBOL ================= */
  $('wishButton').addEventListener('click', function () {
    if (!this.classList.contains('siap')) return;
    dialog('Untuk kamu', 'Semoga semua impianmu tercapai tahun ini. Bahagia selalu, dan jangan lupa makan.', [{ teks: 'Makasih', utama: true }]);
  });

  $('btnUlang').addEventListener('click', function () {
    akhir.hidden = true;
    musik.currentTime = 0;
    musik.play().catch(function () {});
    if (tl) tl.restart();
  });

  $('btnBuatLink').addEventListener('click', function () {
    var wadah = document.createElement('div');
    var p = document.createElement('p');
    p.textContent = 'Tulis nama teman yang sedang ulang tahun. Namanya akan muncul di sapaan pembuka.';
    var input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 24;
    input.placeholder = 'Nama teman';
    function buatLink() {
      var n = input.value.trim().replace(/\s+/g, ' ');
      return location.origin + location.pathname + (n ? '?untuk=' + encodeURIComponent(n) : '');
    }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('dialogTombol').lastChild.click(); });
    wadah.appendChild(p); wadah.appendChild(input);
    dialog('Bikin link buat teman', wadah, [
      { teks: 'Tutup' },
      { teks: navigator.share ? 'Bagikan' : 'Salin link', utama: true, aksi: function () {
        var u = buatLink();
        if (navigator.share) { navigator.share({ title: 'Selamat ulang tahun', url: u }).catch(function () {}); return; }
        if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast('Link disalin. Tinggal tempel di chat.'); }, function () { toast('Link gagal disalin. Coba lagi.'); });
        else toast('Link gagal disalin. Coba lagi.');
      } }
    ]);
  });

  document.addEventListener('contextmenu', function (e) { if (e.target.tagName === 'IMG') e.preventDefault(); });
})();
