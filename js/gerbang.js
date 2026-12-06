/* gerbang.js — konfirmasi umur 13+, putar intro (dengan suara), lalu transisi kotak oranye ke beranda.
   browser tidak mengizinkan video bersuara berjalan sendiri sebelum ada sentuhan/klik,
   jadi tombol "Udah, masuk" sekaligus jadi pemicu intro. */
(function (IAB) {
  'use strict';

  var body = document.body;
  var gerbang = document.getElementById('gerbang');
  var btnUdah = document.getElementById('btnUdah');
  var btnBelum = document.getElementById('btnBelum');
  var intro = document.getElementById('intro');
  var video = document.getElementById('videoIntro');
  var kotak = document.getElementById('introKotak');

  // posisi kotak oranye "bang" di frame terakhir intro (dalam piksel video 854×480)
  var VID = { w: 854, h: 480 };
  var BOX = { x: 445, y: 162, w: 173, h: 106 };
  var KUNCI = 'iab-masuk';
  var sudahTransisi = false;
  var pelan = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function masukLangsung() {
    gerbang.hidden = true;
    intro.hidden = true;
    body.classList.remove('di-gerbang');
    IAB.tonton.dariHash();
  }

  try {
    if (sessionStorage.getItem(KUNCI) === '1') { masukLangsung(); return; }
  } catch (e) {}

  btnUdah.focus({ preventScroll: true });

  function mulai() {
    gerbang.classList.add('pergi');
    intro.classList.add('jalan');
    intro.setAttribute('aria-hidden', 'false');
    video.currentTime = 0;
    video.muted = false;
    var p = video.play();
    if (p && p.catch) {
      p.catch(function () {
        // kalau tetap ditolak (jarang), coba tanpa suara biar nggak macet
        video.muted = true;
        video.play().catch(selesai);
      });
    }
    setTimeout(function () { gerbang.hidden = true; }, 400);
  }

  btnUdah.addEventListener('click', mulai);
  // "Belum": tetap di halaman ini, cuma kasih tahu dengan sopan
  btnBelum.addEventListener('click', function () {
    var teks = document.getElementById('gerbangTeks');
    teks.textContent = 'Oke, balik lagi nanti ya.';
    teks.classList.remove('ganti');
    void teks.offsetWidth;
    teks.classList.add('ganti');
    btnBelum.hidden = true;
    btnUdah.textContent = 'Eh, udah kok';
  });

  function rectKotak() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.min(vw / VID.w, vh / VID.h);
    var ox = (vw - VID.w * s) / 2, oy = (vh - VID.h * s) / 2;
    return { left: ox + BOX.x * s, top: oy + BOX.y * s, width: BOX.w * s, height: BOX.h * s, radius: 6 * s };
  }

  function selesai() {
    if (sudahTransisi) return;
    sudahTransisi = true;
    try { sessionStorage.setItem(KUNCI, '1'); } catch (e) {}

    if (pelan) {
      body.classList.remove('di-gerbang');
      intro.hidden = true;
      IAB.tonton.dariHash();
      return;
    }

    // 1) kotak oranye muncul pas di atas logo "bang"
    var r = rectKotak();
    kotak.style.transition = 'none';
    kotak.style.left = r.left + 'px';
    kotak.style.top = r.top + 'px';
    kotak.style.width = r.width + 'px';
    kotak.style.height = r.height + 'px';
    kotak.style.borderRadius = r.radius + 'px';
    kotak.style.opacity = '1';
    void kotak.offsetWidth;
    kotak.style.transition = '';

    // 2) kotak membesar nutupin layar
    requestAnimationFrame(function () {
      kotak.style.left = '0px';
      kotak.style.top = '0px';
      kotak.style.width = window.innerWidth + 'px';
      kotak.style.height = window.innerHeight + 'px';
      kotak.style.borderRadius = '0px';
    });

    // 3) beranda muncul dari balik oranye
    setTimeout(function () {
      body.classList.remove('di-gerbang');
      video.pause();
      intro.classList.add('selesai');
    }, 600);
    setTimeout(function () {
      intro.hidden = true;
      intro.setAttribute('aria-hidden', 'true');
      IAB.tonton.dariHash();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }, 1100);
  }

  video.addEventListener('ended', function () { setTimeout(selesai, 250); });
  video.addEventListener('error', selesai);
})(window.IAB);
