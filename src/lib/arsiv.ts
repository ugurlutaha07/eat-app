import AsyncStorage from '@react-native-async-storage/async-storage';
import gomulu from '../../public/arsiv/arsiv.json';
import { SITE } from './ayar';

export type Kat = 'corba' | 'ana' | 'pilav' | 'salata' | 'tatli' | 'hamur' | 'kahvalti' | 'icecek';
export type Malzeme = { ad: string; r: string; n: number[]; o: [string, number][] };
export type Tarif = {
  id: string; ad: string; kat: Kat; kisi: number; hz: number; ps: number; et: string[]; ack: string;
  m: [string, number][]; adim: [string, number][]; v?: string; vk?: string; p?: number; foto?: string; benim?: string;
};
type Arsiv = { v: number; malzemeler: Record<string, Malzeme>; tarifler: Tarif[] };

export const KATLAR: { id: Kat; ad: string; soru: string; e: string; renk: string }[] = [
  { id: 'corba', ad: 'Çorba', soru: 'Çorba ne olsun?', e: '🍲', renk: '#FFE3D3' },
  { id: 'ana', ad: 'Ana yemek', soru: 'Ana yemekte ne var?', e: '🍛', renk: '#FCE0E4' },
  { id: 'pilav', ad: 'Pilav & makarna', soru: 'Yanına ne yapalım?', e: '🍚', renk: '#FFF0CC' },
  { id: 'salata', ad: 'Salata & meze', soru: 'Salata, meze?', e: '🥗', renk: '#E5F1DA' },
  { id: 'tatli', ad: 'Tatlı', soru: 'Üstüne bir tatlı?', e: '🍮', renk: '#F6E3F3' },
  { id: 'hamur', ad: 'Hamur işi', soru: 'Hamur işi yapalım mı?', e: '🥟', renk: '#F7E6CF' },
  { id: 'kahvalti', ad: 'Kahvaltı', soru: 'Kahvaltıda ne olsun?', e: '🍳', renk: '#FFF0CC' },
  { id: 'icecek', ad: 'İçecek', soru: 'Ne içelim?', e: '🥤', renk: '#DDEEF3' },
];
export const katBul = (k: string) => KATLAR.find((x) => x.id === k) ?? KATLAR[1];
export const REYON: Record<string, string> = {
  sebze: '🥬 Sebze', meyve: '🍋 Meyve', et: '🥩 Kasap', 'balık': '🐟 Balık', 'süt': '🧀 Süt & yumurta', bakliyat: '🌾 Bakliyat & un',
  hamur: '🥖 Ekmek & yufka', 'kuruyemiş': '🥜 Kuruyemiş', temel: '🫙 Temel', baharat: '🌶️ Baharat', icecek: '🥤 İçecek', ev: '🧼 Ev & temizlik', diger: '🧺 Diğer',
};

export let arsiv = gomulu as unknown as Arsiv;
export async function arsivOku() {
  try { const s = await AsyncStorage.getItem('arsiv'); if (s) { const a = JSON.parse(s); if (a.v > arsiv.v) arsiv = a; } } catch {}
}
/** Yayındaki arşiv daha yeniyse indirir; yeni tarifler uygulama güncellenmeden görünür. */
export async function arsivTazele() {
  try {
    const r = await fetch(`${SITE}/arsiv/arsiv.json?t=${Math.floor(Date.now() / 6e5)}`);
    if (!r.ok) return false;
    const a: Arsiv = await r.json();
    if (!(a.v > arsiv.v) || !a.tarifler?.length) return false;
    arsiv = a; AsyncStorage.setItem('arsiv', JSON.stringify(a)).catch(() => {});
    return true;
  } catch { return false; }
}

export type Besin = { kcal: number; p: number; y: number; k: number; l: number; gram: number };
/** Kişi başı besin değeri: her malzemenin gramı x 100 gramdaki değeri, toplam bölü kişi sayısı. */
export function besin(t: Tarif): Besin {
  const s = [0, 0, 0, 0, 0]; let g = 0;
  for (const [kod, gr] of t.m) {
    const n = arsiv.malzemeler[kod]?.n; if (!n) continue;
    n.forEach((x, i) => { s[i] += (x * gr) / 100; });
    if (kod !== 'su') g += gr;
  }
  const b = (x: number) => Math.round(x / Math.max(1, t.kisi));
  return { kcal: Math.round(s[0] / Math.max(1, t.kisi) / 5) * 5, p: b(s[1]), y: b(s[2]), k: b(s[3]), l: b(s[4]), gram: b(g) };
}

/** 0,5 -> "yarım", 1,5 -> "1 buçuk". Tam gramı zaten yanında yazar. */
function kesirli(x: number) {
  if (x < 0.36) return 'çeyrek';
  if (x < 0.7) return 'yarım';
  if (x >= 10) return String(Math.round(x));
  const y = Math.max(1, Math.round(x * 2) / 2); return y % 1 ? `${Math.floor(y)} buçuk` : String(y);
}
const SIVI = new Set(['su', 'sut', 'etsuyu', 'limonsuyu', 'sirke', 'krema', 'gulsuyu']);
export function gramYaz(kod: string, g: number) {
  const b = SIVI.has(kod) ? ['ml', 'L'] : ['g', 'kg'];
  if (g >= 1000) return `${String(Math.round(g / 50) / 20).replace('.', ',')} ${b[1]}`;
  if (g < 5) return `${String(Math.round(g * 2) / 2 || 0.5).replace('.', ',')} ${b[0]}`;
  return `${g < 50 ? Math.round(g) : Math.round(g / 5) * 5} ${b[0]}`;
}
/** 190 g mercimek -> "1 su bardağı" */
export function olcuYaz(kod: string, g: number) {
  const o = arsiv.malzemeler[kod]?.o ?? [];
  let en = '';
  for (const [ad, gr] of o) { const n = g / gr; if (n >= 0.2 && n <= 60) { const y = kesirli(n); if (y && (!en || n < 12)) { en = `${y} ${ad}`; if (n <= 12) break; } } }
  return en;
}
export const sade = (s: string) => s.toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i' })[c]!);
export const ara = (liste: Tarif[], q: string) => {
  const w = sade(q).split(/\s+/).filter(Boolean);
  return w.length ? liste.filter((t) => { const h = sade(`${t.ad} ${t.m.map((x) => arsiv.malzemeler[x[0]]?.ad).join(' ')}`); return w.every((x) => h.includes(x)); }) : liste;
};

const BIRIM: [RegExp, string, number][] = [
  [/su barda[gğ]ı?/, 'su bardağı', 200], [/çay barda[gğ]ı?/, '', 100], [/yemek kaşı[gğ]ı?/, 'yemek kaşığı', 13], [/tatlı kaşı[gğ]ı?/, 'tatlı kaşığı', 5],
  [/çay kaşı[gğ]ı?/, 'çay kaşığı', 3], [/(kilogram|kilo|kg)\b/, '', 1000], [/(gram|gr|g)\b/, '', 1], [/(litre|lt|l)\b/, '', 1000], [/ml\b/, '', 1],
  [/paket/, 'paket', 100], [/demet/, 'demet', 50], [/diş/, 'diş', 4], [/dilim/, 'dilim', 30], [/(adet|tane)/, 'adet', 100], [/(tutam|fiske)/, '', 1],
];
/** "2 su bardağı un" gibi yapıştırılmış satırları malzeme ve grama çevirir. */
export function satirCoz(satir: string): [string, number] | null {
  let s = satir.toLocaleLowerCase('tr').replace(/[•*\-–]\s*/, '').replace(/\(.*?\)/g, ' ').trim(); if (!s) return null;
  s = s.replace(/yarım/g, '0,5').replace(/çeyrek/g, '0,25').replace(/½/g, ' 1/2').replace(/¼/g, ' 1/4').replace(/¾/g, ' 3/4').replace(/^bir /, '1 ').trim();
  let mik = 1; const m = s.match(/^(\d+(?:[.,]\d+)?)?\s*(?:(\d+)\/(\d+))?/);
  if (m && m[0].trim()) {
    const kes = s.match(/^(\d+)\/(\d+)/);
    mik = kes ? +kes[1] / +kes[2] : (m[1] ? parseFloat(m[1].replace(',', '.')) : 0) + (m[2] ? +m[2] / +m[3] : 0);
    s = s.slice(kes ? kes[0].length : m[0].length).trim();
  }
  let olcu = '', gr = 0;
  for (const [re, ad, g] of BIRIM) { const x = s.match(re); if (x && x.index! < 4) { olcu = ad; gr = g; s = s.slice(x.index! + x[0].length).trim(); break; } }
  const h = sade(s); let en: [string, number] | null = null;
  for (const [kod, z] of Object.entries(arsiv.malzemeler)) {
    const a = sade(z.ad.replace(/\(.*?\)/g, '')).trim(), kel = a.split(/\s+/), tut = kel.filter((k) => h.includes(k)).length;
    const p = h.includes(a) ? 10 + a.length : tut === kel.length ? 6 + a.length : (tut && h.includes(kel[kel.length - 1])) ? tut : 0;
    if (p && (!en || p > en[1])) en = [kod, p];
  }
  if (!en) return null;
  const o = arsiv.malzemeler[en[0]].o, b = o.find((x) => x[0].startsWith(olcu || 'adet'));
  return [en[0], Math.max(1, Math.round(mik * (olcu || !gr ? b?.[1] ?? (gr || 100) : gr)))];
}
