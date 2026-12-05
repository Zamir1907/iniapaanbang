/* pemutar.js — kontrol audio & video + spektrum audio.
   tiap konten dapat wadah baru (.layar-isi), jadi pemutar lama ikut dibuang
   dan nggak ada lagi media "hantu" yang keputar pas tekan spasi. */
window.IAB = window.IAB || {};

(function (IAB) {
  'use strict';

  var IKON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg>',
    suara: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h4l5-4v13l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    bisu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h4l5-4v13l-5-4H4z" fill="currentColor"/><path d="m16.5 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    penuh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };

  function jam(d) {
    if (!isFinite(d) || d < 0) return '0:00';
    var m = Math.floor(d / 60), s = Math.floor(d % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  IAB.jam = jam;

  /* ================= SPEKTRUM =================
     kalau file audionya satu domain dengan web (mis. assets/audio/...), spektrum
     baca frekuensi asli lewat Web Audio. kalau dari server lain, browser melarang
     membaca datanya, jadi spektrum disimulasikan halus dan tetap ikut play/pause/volume. */
  var ctxAudio = null;

  function bisaDianalisis(media) {
    if (!/^https?:$/.test(location.protocol)) return false;
    try { return new URL(media.currentSrc || media.src, location.href).origin === location.origin; } catch (e) { return false; }
  }

  function buatSpektrum(wadah, media) {
    var cv = document.createElement('canvas');
    cv.className = 'spektrum';
    cv.setAttribute('aria-hidden', 'true');
    wadah.appendChild(cv);
    var g = cv.getContext('2d');
    var N = 48;
    var tinggi = new Float32Array(N);    // yang digambar
    var target = new Float32Array(N);
    var fase = new Float32Array(N);
    for (var i = 0; i < N; i++) fase[i] = Math.random() * 100;
    var analyser = null, data = null, sudahCoba = false, rf = null, hidup = true, t0 = performance.now();

    function siapkanAnalyser() {
      if (sudahCoba) return;
      sudahCoba = true;
      if (!bisaDianalisis(media)) return;
      try {
        var A = window.AudioContext || window.webkitAudioContext;
        ctxAudio = ctxAudio || new A();
        var srcNode = ctxAudio.createMediaElementSource(media);
        analyser = ctxAudio.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = .82;
        srcNode.connect(analyser);
        analyser.connect(ctxAudio.destination);
        data = new Uint8Array(analyser.frequencyBinCount);
      } catch (e) { analyser = null; }
    }
    media.addEventListener('play', function () {
      siapkanAnalyser();
      if (ctxAudio && ctxAudio.state === 'suspended') ctxAudio.resume();
    });

    function ukur() {
      var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(1, Math.round(r.width * d));
      cv.height = Math.max(1, Math.round(r.height * d));
    }
    ukur();
    var ro = window.ResizeObserver ? new ResizeObserver(ukur) : null;
    if (ro) ro.observe(cv);

    function gambar(now) {
      if (!hidup) return;
      var main = !media.paused && !media.ended;
      var vol = media.muted ? 0 : media.volume;
      var t = (now - t0) / 1000;

      if (analyser && main) {
        analyser.getByteFrequencyData(data);
        // ambil pita frekuensi secara logaritmik biar nada rendah-tinggi rata
        for (var i = 0; i < N; i++) {
          var a = Math.floor(Math.pow(i / N, 1.6) * (data.length * .75));
          var b = Math.max(a + 1, Math.floor(Math.pow((i + 1) / N, 1.6) * (data.length * .75)));
          var s = 0;
          for (var j = a; j < b; j++) s += data[j];
          target[i] = (s / (b - a)) / 255;
        }
      } else {
        for (var k = 0; k < N; k++) {
          if (main) {
            // simulasi: gabungan beberapa gelombang pelan + denyut ketukan, makin tinggi frekuensi makin kecil
            var x = k / N;
            var denyut = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.05)), 6);
            var v = .34 + .22 * Math.sin(t * 1.7 + fase[k]) + .16 * Math.sin(t * 3.3 + fase[k] * 1.7) + .12 * Math.sin(t * .7 + k * .4);
            v *= (1.05 - x * .55);
            v += denyut * .28 * (1 - x);
            target[k] = Math.max(.04, Math.min(1, v)) * (.35 + vol * .65);
          } else target[k] = .035;
        }
      }
      // pelan-pelan mendekati target: naik agak cepat, turun lebih pelan, biar halus
      for (var m = 0; m < N; m++) {
        var laju = target[m] > tinggi[m] ? .28 : .08;
        tinggi[m] += (target[m] - tinggi[m]) * laju;
      }

      var W = cv.width, H = cv.height, tengah = H * .5;
      g.clearRect(0, 0, W, H);
      var celah = W / N, lebar = Math.max(2, celah * .56);
      var grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#ffc066');
      grad.addColorStop(.5, '#fe9000');
      grad.addColorStop(1, '#ffc066');
      g.fillStyle = grad;
      for (var n = 0; n < N; n++) {
        var h = Math.max(lebar, tinggi[n] * H * .96);
        var x0 = n * celah + (celah - lebar) / 2;
        var y0 = tengah - h / 2;
        g.globalAlpha = .55 + tinggi[n] * .45;
        if (g.roundRect) { g.beginPath(); g.roundRect(x0, y0, lebar, h, lebar / 2); g.fill(); }
        else g.fillRect(x0, y0, lebar, h);
      }
      g.globalAlpha = 1;
      rf = requestAnimationFrame(gambar);
    }
    rf = requestAnimationFrame(gambar);

    return function hentikan() {
      hidup = false;
      cancelAnimationFrame(rf);
      if (ro) ro.disconnect();
    };
  }

  /* ================= PEMUTAR ================= */
  function pasang(wadah, media, opsi) {
    opsi = opsi || {};
    var bersih = [];

    var tengah = document.createElement('button');
    tengah.type = 'button';
    tengah.className = 'tombol-tengah';
    tengah.setAttribute('aria-label', 'Putar');
    tengah.innerHTML = IKON.play;

    var bar = document.createElement('div');
    bar.className = 'kontrol';
    bar.innerHTML =
      '<button type="button" class="k-main" aria-label="Putar">' + IKON.play + '</button>' +
      '<span class="waktu"><span class="k-kini">0:00</span> / <span class="k-total">0:00</span></span>' +
      '<input type="range" class="progres" min="0" max="1000" value="0" aria-label="Posisi">' +
      '<button type="button" class="k-suara" aria-label="Bisukan">' + IKON.suara + '</button>' +
      (opsi.penuh ? '<button type="button" class="k-penuh" aria-label="Layar penuh">' + IKON.penuh + '</button>' : '');
    wadah.appendChild(tengah);
    wadah.appendChild(bar);
    wadah.classList.add('bisa-klik');

    if (opsi.spektrum) bersih.push(buatSpektrum(wadah, media));

    var bMain = bar.querySelector('.k-main');
    var bSuara = bar.querySelector('.k-suara');
    var bPenuh = bar.querySelector('.k-penuh');
    var kini = bar.querySelector('.k-kini');
    var total = bar.querySelector('.k-total');
    var prog = bar.querySelector('.progres');
    var geser = false, timerDiam = null;

    function toggle() {
      if (media.paused || media.ended) {
        var p = media.play();
        if (p && p.catch) p.catch(function () { IAB.toast && IAB.toast('Belum bisa diputar. Coba lagi sebentar.'); });
      } else media.pause();
    }
    function perbarui() {
      var main = !media.paused && !media.ended;
      wadah.classList.toggle('main', main);
      bMain.innerHTML = main ? IKON.pause : IKON.play;
      bMain.setAttribute('aria-label', main ? 'Jeda' : 'Putar');
      if (main) bangunkan(); else wadah.classList.remove('diam');
    }
    function waktu() {
      kini.textContent = jam(media.currentTime);
      if (isFinite(media.duration)) total.textContent = jam(media.duration);
      if (!geser && media.duration) {
        var v = media.currentTime / media.duration * 1000;
        prog.value = v;
        prog.style.setProperty('--p', (v / 10) + '%');
      }
    }
    function bangunkan() {
      wadah.classList.remove('diam');
      clearTimeout(timerDiam);
      timerDiam = setTimeout(function () { if (!media.paused) wadah.classList.add('diam'); }, 2200);
    }

    // klik di mana saja pada layar (selain bilah kontrol) = putar / jeda
    wadah.addEventListener('click', function (e) {
      if (e.target.closest('.kontrol')) return;
      toggle();
      bangunkan();
    });
    wadah.addEventListener('dblclick', function (e) {
      if (!bPenuh || e.target.closest('.kontrol')) return;
      bPenuh.click();
    });
    bMain.addEventListener('click', toggle);
    media.addEventListener('play', perbarui);
    media.addEventListener('pause', perbarui);
    media.addEventListener('ended', perbarui);
    media.addEventListener('timeupdate', waktu);
    media.addEventListener('loadedmetadata', waktu);
    media.addEventListener('durationchange', function () {
      waktu();
      if (opsi.padaDurasi && isFinite(media.duration)) opsi.padaDurasi(media.duration);
    });

    prog.addEventListener('input', function () {
      geser = true;
      prog.style.setProperty('--p', (prog.value / 10) + '%');
      if (media.duration) media.currentTime = prog.value / 1000 * media.duration;
    });
    prog.addEventListener('change', function () { geser = false; });

    bSuara.addEventListener('click', function () {
      media.muted = !media.muted;
      bSuara.innerHTML = media.muted ? IKON.bisu : IKON.suara;
      bSuara.setAttribute('aria-label', media.muted ? 'Nyalakan suara' : 'Bisukan');
    });
    if (bPenuh) {
      bPenuh.addEventListener('click', function () {
        var layar = wadah.closest('.layar') || wadah;
        if (document.fullscreenElement) document.exitFullscreen();
        else if (layar.requestFullscreen) layar.requestFullscreen();
        else if (media.webkitEnterFullscreen) media.webkitEnterFullscreen();
      });
    }
    wadah.addEventListener('pointermove', bangunkan);

    return {
      toggle: toggle,
      maju: function (detik) { if (media.duration) media.currentTime = Math.max(0, Math.min(media.duration, media.currentTime + detik)); bangunkan(); },
      bisu: function () { bSuara.click(); },
      penuh: function () { if (bPenuh) bPenuh.click(); },
      buang: function () {
        clearTimeout(timerDiam);
        bersih.forEach(function (f) { f && f(); });
        media.pause();
        // lepas sumbernya supaya benar-benar berhenti download & bunyi
        media.removeAttribute('src');
        while (media.firstChild) media.removeChild(media.firstChild);
        try { media.load(); } catch (e) {}
      }
    };
  }

  IAB.pemutar = { pasang: pasang };
})(window.IAB);
