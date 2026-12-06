/**
 * Cloudflare Pages Function: /api/ucapan
 *
 * Menyimpan nama + foto untuk link ucapan ulang tahun, lalu memberi kode pendek.
 *   POST /api/ucapan        body: { nama, foto }  -> { id }
 *   GET  /api/ucapan?id=..  -> { nama, foto }
 *
 * Butuh KV namespace yang di-bind dengan nama HBD_KV
 * (Cloudflare dashboard → Workers & Pages → proyek → Settings → Bindings → KV namespace).
 */

const MASA_SIMPAN_HARI = 365;            // link kedaluwarsa setelah sekian hari
const MAKS_FOTO_BYTE = 400 * 1024;       // batas ukuran foto (sudah dikecilkan di browser)
const MAKS_NAMA = 24;
const HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': status === 200 ? 'public, max-age=300' : 'no-store'
    }
  });
}

function buatId(panjang = 8) {
  const acak = new Uint8Array(panjang);
  crypto.getRandomValues(acak);
  let id = '';
  for (const b of acak) id += HURUF[b % HURUF.length];
  return id;
}

function bersihkanNama(nama) {
  return String(nama || '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAKS_NAMA);
}

export async function onRequestGet({ request, env }) {
  if (!env.HBD_KV) return json({ galat: 'penyimpanan belum diatur' }, 503);
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[A-Za-z0-9]{6,12}$/.test(id)) return json({ galat: 'kode tidak valid' }, 400);
  const data = await env.HBD_KV.get('ucapan:' + id, 'json');
  if (!data) return json({ galat: 'tidak ditemukan' }, 404);
  return json({ nama: data.nama || '', foto: data.foto || '' });
}

export async function onRequestPost({ request, env }) {
  if (!env.HBD_KV) return json({ galat: 'penyimpanan belum diatur' }, 503);

  let body;
  try { body = await request.json(); } catch (e) { return json({ galat: 'data tidak terbaca' }, 400); }

  const nama = bersihkanNama(body.nama);
  const foto = typeof body.foto === 'string' ? body.foto : '';

  if (!nama && !foto) return json({ galat: 'isi nama atau foto' }, 400);
  if (foto) {
    if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(foto)) return json({ galat: 'format foto tidak didukung' }, 400);
    if (foto.length > MAKS_FOTO_BYTE * 1.37) return json({ galat: 'foto terlalu besar' }, 413);
  }

  // cari kode yang belum dipakai
  let id = buatId();
  for (let i = 0; i < 3 && (await env.HBD_KV.get('ucapan:' + id)); i++) id = buatId();

  await env.HBD_KV.put('ucapan:' + id, JSON.stringify({ nama, foto, dibuat: Date.now() }), {
    expirationTtl: MASA_SIMPAN_HARI * 24 * 60 * 60
  });
  return json({ id });
}

export async function onRequest({ request }) {
  // metode lain ditolak
  return json({ galat: 'metode ' + request.method + ' tidak didukung' }, 405);
}
