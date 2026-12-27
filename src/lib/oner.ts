import { arsiv, besin, type Kat, type Tarif } from './arsiv';
import { ayarlar, gun, menu, oku, puan, tarif, tarifler, tarih, yazHepsi, type Menu, type Tur } from './depo';
import { pay } from './kisiler';

const karis = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
export const HEP_VAR = new Set(['su', 'tuz']);
export const eksikler = (t: Tarif, s = oku()) => [...new Set(t.m.map((x) => x[0]))].filter((k) => !HEP_VAR.has(k) && !s.k.pantry[k]);
export const sevmeyenler = (t: Tarif, s = oku()) => s.uyeler.filter((u) => !u.gone && (s.k.dislike[u.id]?.data.m ?? []).some((k: string) => t.m.some((x) => x[0] === k)));
/** Bir yemeğin en son kaç gün önce yendiği. */
export function sonYenen(id: string, g = gun(), s = oku()) {
  let en = 999;
  for (const [k, x] of Object.entries(s.k.menu)) if (x.data.d.includes(id)) { const f = Math.round((tarih(g).getTime() - tarih(k).getTime()) / 864e5); if (f !== 0) en = Math.min(en, Math.abs(f)); }
  return en;
}
export function skor(t: Tarif, g: string, s = oku(), tohum = '') {
  let p = karis(g + t.id + tohum) * 3;
  const son = sonYenen(t.id, g, s); if (son < 14) p -= (14 - son) / 2.5;
  const pu = puan(t.id, s); if (pu) p += (pu.ort - 3) * 0.9;
  if (Object.keys(s.k.pantry).length > 4) { const n = new Set(t.m.map((x) => x[0])).size; p += 2.5 * (1 - eksikler(t, s).length / Math.max(1, n)); }
  p -= sevmeyenler(t, s).length * 1.5;
  if (t.benim) p += 0.8;
  if (s.ramazan.acik && t.et.includes('ramazan')) p += 1.2;
  if (t.hz + t.ps > 100 && ![0, 6].includes(tarih(g).getDay())) p -= 1.2;
  return p;
}
export const oylar = (g: string, id: string, s = oku()) => s.uyeler.filter((u) => !u.gone).map((u) => ({ u, v: s.k.vote[`${g}|${id}|${u.id}`]?.data.v as number | undefined })).filter((x) => x.v);
/** Kaydırma destesi: ailenin beğendikleri öne gelir, kendi sevmediğin malzemeliler hiç çıkmaz. */
export function deste(kat: Kat, g: string, s = oku(), adet = 12) {
  const benim = s.oturum?.me ?? '';
  const sevmem = new Set<string>(s.k.dislike[benim]?.data.m ?? []);
  return tarifler(s).filter((t) => t.kat === kat && !s.k.vote[`${g}|${t.id}|${benim}`] && !t.m.some((x) => sevmem.has(x[0])))
    .map((t) => [t, skor(t, g, s) + oylar(g, t.id, s).reduce((a, x) => a + (x.v! > 0 ? 3 : -1.5), 0)] as const)
    .sort((a, b) => b[1] - a[1]).slice(0, adet).map((x) => x[0]);
}
export function adaylar(kat: Kat, g: string, s = oku()) {
  return tarifler(s).filter((t) => t.kat === kat).map((t) => ({ t, o: oylar(g, t.id, s) })).filter((x) => x.o.length)
    .map((x) => ({ ...x, net: x.o.reduce((a, y) => a + y.v!, 0) })).filter((x) => x.o.some((y) => y.v! > 0)).sort((a, b) => b.net - a.net);
}
export function onerMenu(g: string, kullanilan: Set<string>, tohum = '', s = oku()) {
  const sira = ayarlar(s).sira as Kat[], d: string[] = [];
  for (const k of sira) {
    if (k === 'tatli' && ![0, 3, 5, 6].includes(tarih(g).getDay())) continue;
    if (k === 'kahvalti' && ![0, 6].includes(tarih(g).getDay())) continue;
    const l = tarifler(s).filter((t) => t.kat === k && !kullanilan.has(t.id)).map((t) => [t, skor(t, g, s, tohum)] as const).sort((a, b) => b[1] - a[1]);
    if (l[0]) { d.push(l[0][0].id); kullanilan.add(l[0][0].id); }
  }
  return d;
}
export const menuKcal = (d: string[], s = oku()) => d.reduce((a, id) => { const t = tarif(id, s); return a + (t ? besin(t).kcal : 0); }, 0);

/** Menüyü kaydeder; evde olmayan malzemeleri kişi sayısına göre alışveriş listesine işler. */
export function menuKaydet(l: [string, string[]][], kisi: number, kim?: string[]) {
  const s = oku(), p = pay(kisi, kim, s), y: [Tur, string, any][] = [];
  for (const [g, d] of l) {
    y.push(['menu', g, d.length ? ({ d, kisi, at: Date.now(), ...(kim?.length ? { kim, pay: p } : {}) } as Menu) : null]);
    const t: Record<string, number> = {};
    for (const id of d) { const r = tarif(id, s); if (r) for (const [k, gr] of r.m) if (!HEP_VAR.has(k) && !s.k.pantry[k]) t[k] = (t[k] ?? 0) + (gr * p) / r.kisi; }
    for (const [key, x] of Object.entries(s.k.shop)) if (key.startsWith(g + '|') && !t[x.data.kod]) y.push(['shop', key, null]);
    for (const [kod, gr] of Object.entries(t)) y.push(['shop', `${g}|${kod}`, { kod, g: Math.round(gr), ok: s.k.shop[`${g}|${kod}`]?.data.ok ?? 0 }]);
  }
  yazHepsi(y);
}
export type AlKalem = { id: string; ad: string; kod?: string; g: number; ok: boolean; r: string; anah: string[]; by: string; uid?: string; elle: boolean };
export function alisveris(s = oku()): AlKalem[] {
  const m = new Map<string, AlKalem>();
  for (const [key, x] of Object.entries(s.k.shop)) {
    const { kod, g = 0, ok, ad, uid, r } = x.data, elle = /^[uxk]/.test(key), z = kod ? arsiv.malzemeler[kod] : null; if (kod && !z) continue;
    const id = kod ? `${kod}${ok ? '+' : ''}` : key, e = m.get(id);
    if (e) { e.g += g; e.anah.push(key); if (elle) { e.elle = true; e.by = x.by; } } else m.set(id, { id, ad: z?.ad ?? ad, kod, g, ok: !!ok, r: z?.r ?? r ?? 'diger', anah: [key], by: x.by, uid, elle });
  }
  return [...m.values()].sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}

export const OZEL: Record<string, { ad: string; alt: string; e: string; renk: string; menu: [string, string[]][] }> = {
  ramazan: { ad: 'Ramazan', alt: 'İftar sofraları', e: '🌙', renk: '#DDE6F6', menu: [
    ['İlk iftar', ['mercimek', 'karniyarik', 'pirinc', 'cacik', 'gullac']], ['Klasik iftar', ['ezogelin', 'izmir-kofte', 'bulgur', 'coban', 'sutlac']],
    ['Hafif iftar', ['yayla', 'tavuk-sote', 'pirinc', 'mevsim', 'keskul']], ['Kalabalık iftar', ['tarhana', 'kuzu-incik', 'nohutlu', 'patlican-salata', 'revani']],
    ['Fırın iftarı', ['domates-c', 'firin-tavuk', 'firin-makarna', 'semizotu', 'gullac']], ['Köfteli iftar', ['mercimek', 'kadinbudu', 'patates-pure', 'saksuka', 'muhallebi']],
    ['Dolmalı iftar', ['sehriye', 'biber-dolma', 'su-boregi', 'cacik', 'kazandibi']], ['Kadir Gecesi', ['mantar-c', 'musakka', 'ic-pilav', 'haydari', 'sekerpare']]] },
  bayram: { ad: 'Bayram', alt: 'Büyük sofralar', e: '🍬', renk: '#F6E3F3', menu: [
    ['Bayram sabahı', ['menemen', 'su-boregi', 'pogaca', 'yaprak-sarma']], ['Bayram yemeği', ['dugun', 'kuzu-tandir', 'ic-pilav', 'coban', 'baklava']],
    ['Kurban sofrası', ['yayla', 'kavurma', 'pirinc', 'cacik', 'irmik-helva']], ['Büyükler geldi', ['ezogelin', 'hunkar', 'perde-pilavi', 'mevsim', 'kadayif']],
    ['Bayram ikramı', ['yaprak-sarma', 'icli-kofte', 'su-boregi', 'baklava', 'lokum']]] },
  misafir: { ad: 'Misafir', alt: 'Ağırlama menüleri', e: '🫖', renk: '#E5F1DA', menu: [
    ['Akşam yemeği', ['mantar-c', 'hunkar', 'pirinc', 'gavurdagi', 'kunefe']], ['Kebap gecesi', ['ezogelin', 'adana', 'bulgur', 'acili-ezme', 'kunefe']],
    ['Balık sofrası', ['balik-c', 'levrek', 'roka', 'fava', 'irmik-helva']], ['Beş çayı', ['kisir', 'pogaca', 'sigara-boregi', 'mozaik', 'elmali-kurabiye']],
    ['Meze sofrası', ['humus', 'haydari', 'muhammara', 'yaprak-sarma', 'sis', 'trilece']], ['Zeytinyağlı sofra', ['kabak-c', 'enginar', 'taze-fasulye', 'yaprak-sarma', 'ayva']]] },
};
