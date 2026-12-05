/* tonton.js — halaman tonton: layar (tautan / audio / video), info kanal, suka, bagikan,
   deskripsi, komentar, dan daftar berikutnya.
   alamat: #tonton/<id>. pindah antar konten tidak menambah riwayat, jadi tombol
   Kembali (dan back di HP) selalu langsung ke beranda. */
window.IAB = window.IAB || {};

(function (IAB) {
  'use strict';

  var hal = document.getElementById('tonton');
  var layar = document.getElementById('layar');
  var judul = document.getElementById('tontonJudul');
  var stat = document.getElementById('tontonStat');
  var desk = document.getElementById('deskripsi');
  var btnSuka = document.getElementById('btnSuka');
  var jumlahSuka = document.getElementById('jumlahSuka');
  var btnSalin = document.getElementById('btnSalin');
  var jumlahKom = document.getElementById('jumlahKomentar');
  var daftarKom = document.getElementById('daftarKomentar');
  var formKom = document.getElementById('formKomentar');
  var inputKom = document.getElementById('inputKomentar');
  var daftarLanjut = document.getElementById('daftarLanjut');

  var sekarang = null, pemutar = null, dariBeranda = false;

  function cari(id) { return IAB.konten.filter(function (k) { return k.id === id; })[0]; }
  function simpanan(kunci, awal) { try { var v = JSON.parse(localStorage.getItem(kunci)); return v == null ? awal : v; } catch (e) { return awal; } }
  function simpan(kunci, v) { try { localStorage.setItem(kunci, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, teks) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (teks != null) e.textContent = teks;
    return e;
  }
  IAB.el = el;

  // buka tautan di tab baru TANPA mengubah tab ini.
  // (versi lama memakai window.open(..., 'noopener') yang selalu mengembalikan null,
  //  sehingga tab ini ikut pindah ke tautan dan hasilnya jadi dobel.)
  function bukaTujuan(k) {
    var a = document.createElement('a');
    a.href = IAB.tujuan(k);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  /* ---------- layar ---------- */
  function buangPemutar() {
    if (pemutar) { pemutar.buang(); pemutar = null; }
  }

  function isiLayar(k) {
    buangPemutar();
    layar.innerHTML = '';
    layar.className = 'layar';
    var wadah = el('div', 'layar-isi');
    wadah.tabIndex = -1;
    layar.appendChild(wadah);

    if (k.jenis === 'tautan') {
      layar.classList.add('layar-tautan');
      var seni = el('div', 'layar-seni');
      var img = el('img');
      img.src = k.thumb; img.alt = '';
      seni.appendChild(img);
      var cta = el('div', 'layar-cta');
      var dalam = el('div');
      var b = el('button', 'tombol tombol-oranye', 'Kunjungi');
      b.type = 'button';
      b.addEventListener('click', function () { bukaTujuan(k); });
      dalam.appendChild(b);
      dalam.appendChild(el('p', '', k.catatanLayar));
      cta.appendChild(dalam);
      wadah.appendChild(seni);
      wadah.appendChild(cta);
      return;
    }

    if (k.jenis === 'audio') {
      layar.classList.add('layar-audio');
      var a = document.createElement('audio');
      a.preload = 'metadata';
      // file lokal dicoba dulu (kalau ada), baru server luar
      if (k.srcLokal) { var s1 = el('source'); s1.src = k.srcLokal; s1.type = 'audio/mpeg'; a.appendChild(s1); }
      var s2 = el('source'); s2.src = k.src; s2.type = 'audio/mpeg'; a.appendChild(s2);
      wadah.appendChild(a);
      pemutar = IAB.pemutar.pasang(wadah, a, { spektrum: true });
      return;
    }

    if (k.jenis === 'video') {
      layar.classList.add('layar-video');
      var v = document.createElement('video');
      v.src = k.src;
      v.poster = k.thumb;
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.preload = 'metadata';
      wadah.appendChild(v);
      pemutar = IAB.pemutar.pasang(wadah, v, { penuh: true });
    }
  }

  /* ---------- info kanal ---------- */
  function isiKanal() {
    stat.innerHTML = '';
    var foto = el('img', 'kanal-foto');
    foto.src = IAB.kanal.foto; foto.alt = '';
    var teks = el('div', 'kanal-teks');
    var nama = el('p', 'kanal-nama', IAB.kanal.nama);
    var c = el('span', 'centang-oranye');
    c.setAttribute('aria-label', 'Akun terverifikasi');
    nama.appendChild(c);
    teks.appendChild(nama);
    teks.appendChild(el('p', 'kanal-pengikut', IAB.kanal.pengikut + ' pengikut'));
    stat.appendChild(foto);
    stat.appendChild(teks);
    stat.appendChild(IAB.tombolIkuti());
  }

  /* ---------- deskripsi ---------- */
  function isiDeskripsi(k) {
    desk.innerHTML = '';
    desk.classList.add('ringkas');
    desk.appendChild(el('p', 'desk-meta', k.views + ' x ditonton · ' + k.waktu));
    var isi = el('div', 'desk-isi');
    (k.deskripsi || []).forEach(function (p) { isi.appendChild(el('p', '', p)); });
    desk.appendChild(isi);
    var lagi = el('button', 'desk-lagi', 'Selengkapnya');
    lagi.type = 'button';
    lagi.addEventListener('click', function () {
      var r = desk.classList.toggle('ringkas');
      lagi.textContent = r ? 'Selengkapnya' : 'Sembunyikan';
    });
    desk.appendChild(lagi);
  }

  /* ---------- komentar ---------- */
  function komentarKamu(id) { return simpanan('iab-kom-' + id, []); }

  function barisKomentar(c, baru) {
    var li = el('li', baru ? 'baru' : '');
    var av = el('span', 'avatar');
    av.setAttribute('aria-hidden', 'true');
    if (c.kamu) {
      av.textContent = 'K';
      av.style.setProperty('--w', '#3a3a3a');
    } else {
      var img = el('img');
      img.alt = ''; img.loading = 'lazy';
      img.src = IAB.avatar(c.u);
      img.onerror = function () { av.textContent = c.u.charAt(0).toUpperCase(); img.remove(); };
      av.style.setProperty('--w', '#2a2a2a');
      av.appendChild(img);
    }
    var isi = el('div');
    var kepala = el('p', 'kom-kepala');
    kepala.appendChild(el('b', '', c.kamu ? 'Kamu' : '@' + c.u));
    kepala.appendChild(el('span', '', c.t));
    isi.appendChild(kepala);
    isi.appendChild(el('p', 'kom-isi', c.isi));
    var aksi = el('div', 'kom-aksi');
    var suka = el('button');
    suka.type = 'button';
    suka.setAttribute('aria-pressed', 'false');
    suka.setAttribute('aria-label', 'Suka');
    suka.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H4v-9h3Zm2 9V10l4-7c1.4 0 2.3 1.1 2 2.4L14.4 9H19c1.2 0 2 1.1 1.8 2.2l-1.4 7A2.2 2.2 0 0 1 17.2 20H9Z" fill="currentColor"/></svg><span></span>';
    var angka = suka.querySelector('span');
    angka.textContent = c.s || '';
    suka.addEventListener('click', function () {
      var on = suka.getAttribute('aria-pressed') !== 'true';
      suka.setAttribute('aria-pressed', on);
      if (c.kamu) angka.textContent = on ? '1' : '';
    });
    aksi.appendChild(suka);
    var balas = el('button', '', 'Balas');
    balas.type = 'button';
    balas.addEventListener('click', function () {
      inputKom.value = c.kamu ? '' : '@' + c.u + ' ';
      inputKom.focus();
    });
    aksi.appendChild(balas);
    isi.appendChild(aksi);
    li.appendChild(av);
    li.appendChild(isi);
    return li;
  }

  function isiKomentar(k) {
    daftarKom.innerHTML = '';
    var milikmu = komentarKamu(k.id).slice().reverse();
    milikmu.forEach(function (c) { daftarKom.appendChild(barisKomentar(c)); });
    (k.komentar || []).forEach(function (c) { daftarKom.appendChild(barisKomentar(c)); });
    jumlahKom.textContent = (milikmu.length + (k.komentar || []).length).toLocaleString('id-ID');
  }

  formKom.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!sekarang) return;
    var isi = inputKom.value.trim().replace(/\s+/g, ' ').slice(0, 140);
    if (!isi) { inputKom.focus(); return; }
    var arr = komentarKamu(sekarang.id);
    arr.push({ kamu: true, t: 'Baru saja', isi: isi });
    simpan('iab-kom-' + sekarang.id, arr.slice(-20));
    daftarKom.insertBefore(barisKomentar({ kamu: true, t: 'Baru saja', isi: isi }, true), daftarKom.firstChild);
    jumlahKom.textContent = (parseInt(jumlahKom.textContent.replace(/\D/g, ''), 10) + 1).toLocaleString('id-ID');
    inputKom.value = '';
    inputKom.blur();
  });

  /* ---------- suka & bagikan ---------- */
  function isiSuka(k) {
    var on = simpanan('iab-suka-' + k.id, false);
    btnSuka.setAttribute('aria-pressed', on ? 'true' : 'false');
    jumlahSuka.textContent = k.suka;
  }
  btnSuka.addEventListener('click', function () {
    if (!sekarang) return;
    var on = !simpanan('iab-suka-' + sekarang.id, false);
    simpan('iab-suka-' + sekarang.id, on);
    isiSuka(sekarang);
    IAB.toast(on ? 'Ditambahkan ke video yang disukai' : 'Dihapus dari video yang disukai');
  });
  btnSalin.addEventListener('click', function () {
    var url = location.href;
    var data = { title: sekarang ? sekarang.judul : 'iniapaan bang', url: url };
    if (navigator.share && /Mobi|Android|iPhone/i.test(navigator.userAgent)) {
      navigator.share(data).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { IAB.toast('Link disalin'); }, function () { IAB.toast(url); });
    } else IAB.toast(url);
  });

  /* ---------- berikutnya ---------- */
  function isiLanjut(k) {
    daftarLanjut.innerHTML = '';
    IAB.konten.forEach(function (x) {
      if (x.id === k.id) return;
      var b = el('button', 'lanjut');
      b.type = 'button';
      b.appendChild(IAB.buatThumb(x));
      var t = el('div');
      t.appendChild(el('p', 'lanjut-judul', x.judul));
      var sub = el('p', 'lanjut-sub', IAB.kanal.nama);
      var c = el('span', 'centang-oranye');
      c.style.marginLeft = '4px';
      sub.appendChild(c);
      sub.appendChild(el('br'));
      sub.appendChild(document.createTextNode(x.viewsSingkat + ' x ditonton · ' + x.waktu));
      t.appendChild(sub);
      b.appendChild(t);
      b.addEventListener('click', function () { IAB.bukaKonten(x.id); });
      daftarLanjut.appendChild(b);
    });
  }

  /* ---------- buka / tutup ---------- */
  function tampil(id) {
    var k = cari(id);
    if (!k) return false;
    sekarang = k;
    isiLayar(k);
    judul.textContent = k.judul;
    isiKanal();
    isiDeskripsi(k);
    isiSuka(k);
    isiKomentar(k);
    isiLanjut(k);
    hal.classList.add('buka');
    hal.setAttribute('aria-hidden', 'false');
    hal.scrollTop = 0;
    document.body.classList.add('terkunci');
    document.title = k.judul + ' · iniapaan bang';
    setTimeout(function () {
      var tujuan = layar.querySelector('.tombol-tengah, .tombol');
      if (tujuan) tujuan.focus({ preventScroll: true });
    }, 350);
    return true;
  }

  function tutup() {
    buangPemutar();
    if (document.fullscreenElement) document.exitFullscreen();
    hal.classList.remove('buka');
    hal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('terkunci');
    document.title = 'iniapaan bang';
    var id = sekarang && sekarang.id;
    sekarang = null;
    dariBeranda = false;
    layar.innerHTML = '';
    // fokus dikembalikan ke kartu hanya kalau pengguna memakai keyboard (Tab),
    // supaya tombol spasi di beranda tidak membuka video lagi tanpa sengaja
    if (id && IAB.pakaiKeyboard) {
      var kartu = document.querySelector('.kartu[data-id="' + id + '"]');
      if (kartu) kartu.focus({ preventScroll: true });
    } else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  // deteksi cara navigasi: Tab = keyboard, klik/sentuh = pointer
  IAB.pakaiKeyboard = false;
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab') IAB.pakaiKeyboard = true; });
  document.addEventListener('pointerdown', function () { IAB.pakaiKeyboard = false; });

  function dariHash() {
    var m = location.hash.match(/^#tonton\/([\w-]+)/);
    if (!m) { if (hal.classList.contains('buka')) tutup(); return; }
    if (!cari(m[1])) { history.replaceState(null, '', location.pathname + location.search); return; }
    if (!sekarang || sekarang.id !== m[1]) tampil(m[1]);
  }

  IAB.bukaKonten = function (id) {
    if (!cari(id)) return;
    if (hal.classList.contains('buka')) {
      // ganti konten tanpa nambah riwayat
      history.replaceState(null, '', '#tonton/' + id);
      tampil(id);
    } else {
      dariBeranda = true;
      history.pushState(null, '', '#tonton/' + id);
      tampil(id);
    }
  };

  function keBeranda() {
    if (dariBeranda) history.back();          // balik ke entri beranda yang asli
    else { history.replaceState(null, '', location.pathname + location.search); tutup(); }
  }
  document.getElementById('btnBalik').addEventListener('click', keBeranda);
  hal.querySelector('.tonton-bar .logo').addEventListener('click', function (e) { e.preventDefault(); keBeranda(); });
  window.addEventListener('popstate', dariHash);
  window.addEventListener('hashchange', dariHash);

  /* ---------- pintasan keyboard (seperti pemutar video pada umumnya) ---------- */
  document.addEventListener('keydown', function (e) {
    if (!hal.classList.contains('buka')) return;
    var tag = (e.target.tagName || '').toLowerCase();
    var ngetik = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
    if (e.key === 'Escape' && !document.fullscreenElement) { keBeranda(); return; }
    if (ngetik || !pemutar || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ' || e.key === 'k' || e.key === 'K') { e.preventDefault(); pemutar.toggle(); }
    else if (e.key === 'ArrowRight' || e.key === 'l') { e.preventDefault(); pemutar.maju(5); }
    else if (e.key === 'ArrowLeft' || e.key === 'j') { e.preventDefault(); pemutar.maju(-5); }
    else if (e.key === 'm' || e.key === 'M') pemutar.bisu();
    else if (e.key === 'f' || e.key === 'F') pemutar.penuh();
  });

  IAB.tonton = { dariHash: dariHash };
})(window.IAB);
