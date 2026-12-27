import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { ANAHTAR, SUNUCU, sunucuOku } from './ayar';
import { arsiv, arsivOku, arsivTazele, type Tarif } from './arsiv';

import type { Ramazan } from './ramazan';

export type Tur = 'vote' | 'menu' | 'shop' | 'recipe' | 'rating' | 'msg' | 'dislike' | 'pantry' | 'set';
export type Kalem = { data: any; by: string };
export type Uye = { id: string; name: string; photo: string | null; chef: boolean; gone: boolean };
type Oturum = { token: string; me: string; code: string; name: string; channel: string };
export type Menu = { d: string[]; kisi: number; at: number; kim?: string[]; pay?: number };
type Durum = {
  hazir: boolean; oturum: Oturum | null; rev: number; uyeler: Uye[]; k: Record<Tur, Record<string, Kalem>>;
  kuyruk: { kind: Tur; key: string; data: any }[]; okundu: number; surum: number; cevrimdisi: boolean; bildirim: boolean; saat: number; ramazan: Ramazan;
};
const BOS = () => ({ vote: {}, menu: {}, shop: {}, recipe: {}, rating: {}, msg: {}, dislike: {}, pantry: {}, set: {} }) as Durum['k'];
let S: Durum = { hazir: false, oturum: null, rev: 0, uyeler: [], k: BOS(), kuyruk: [], okundu: 0, surum: 0, cevrimdisi: false, bildirim: false, saat: 17, ramazan: { acik: false, il: 'İstanbul', iftar: 90, sahur: 60 } };
const dinle = new Set<() => void>();
let kayit: any;
export function kur(p: Partial<Durum>) {
  S = { ...S, ...p }; dinle.forEach((f) => f());
  clearTimeout(kayit);
  kayit = setTimeout(() => { const { hazir, cevrimdisi, surum, ...x } = S; AsyncStorage.setItem('durum', JSON.stringify(x)).catch(() => {}); }, 250);
}
export const oku = () => S;
export const useDepo = () => useSyncExternalStore((f) => { dinle.add(f); return () => { dinle.delete(f); }; }, () => S, () => S);

export class Hata extends Error {}
export async function rpc<T = any>(ad: string, govde: object): Promise<T> {
  const ac = new AbortController(), z = setTimeout(() => ac.abort(), 20000);
  try {
    const r = await fetch(`${SUNUCU}/rest/v1/rpc/${ad}`, { method: 'POST', headers: { apikey: ANAHTAR, 'content-type': 'application/json' }, body: JSON.stringify(govde), signal: ac.signal });
    const t = await r.text(), j = t ? JSON.parse(t) : null;
    if (!r.ok) throw new Hata(j?.message ?? 'sunucu');
    return j;
  } finally { clearTimeout(z); }
}
export const kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
export const gun = (kac = 0, d = new Date()) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + kac);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
export const tarih = (g: string) => { const [y, a, b] = g.split('-').map(Number); return new Date(y, a - 1, b); };
export const gunYaz = (g: string) => g === gun() ? 'Bugün' : g === gun(-1) ? 'Dün' : g === gun(1) ? 'Yarın' : tarih(g).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

export function yaz(kind: Tur, key: string, data: any) { yazHepsi([[kind, key, data]]); }
export function yazHepsi(l: [Tur, string, any][]) {
  if (!S.oturum || !l.length) return;
  const k = { ...S.k }; let q = S.kuyruk;
  for (const [kind, key, data] of l) {
    const m = { ...k[kind] };
    if (data === null) delete m[key]; else m[key] = { data, by: m[key]?.by ?? S.oturum.me };
    k[kind] = m; q = [...q.filter((x) => x.kind !== kind || x.key !== key), { kind, key, data }];
  }
  kur({ k, kuyruk: q }); clearTimeout(gonderZ); gonderZ = setTimeout(esitle, 120);
}

let gonderZ: any, calisiyor: Promise<void> | null = null, tekrar = false;
export function esitle(): Promise<void> {
  if (calisiyor) { tekrar = true; return calisiyor; }
  calisiyor = (async () => { do { tekrar = false; await birTur(); } while (tekrar); })().finally(() => { calisiyor = null; });
  return calisiyor;
}
async function birTur() {
  const o = S.oturum; if (!o) return;
  try {
    while (S.kuyruk.length) {
      const dilim = S.kuyruk.slice(0, 100);
      const r = await rpc('home_push', { p_token: o.token, p_items: dilim });
      if (S.oturum !== o) return;
      const k = { ...S.k }, q = S.kuyruk.filter((x) => !dilim.includes(x));
      for (const x of r.rejected as any[]) {
        if (q.some((y) => y.kind === x.kind && y.key === x.key)) continue;
        const m = { ...k[x.kind as Tur] }; if (x.data) m[x.key] = { data: x.data, by: x.by }; else delete m[x.key]; k[x.kind as Tur] = m;
      }
      kur({ kuyruk: q, k }); canliHaber();
    }
    const c = await rpc('home_pull', { p_token: o.token, p_since: S.rev });
    if (S.oturum !== o) return;
    const uye: Uye[] = c.members ?? [];
    if (!c.items.length && c.rev === S.rev && !S.cevrimdisi && JSON.stringify(uye) === JSON.stringify(S.uyeler) && c.name === o.name) return;
    const k = { ...S.k }, bekleyen = new Set(S.kuyruk.map((x) => x.kind + x.key));
    for (const t of new Set(c.items.map((x: any) => x.kind)) as Set<Tur>) k[t] = { ...k[t] };
    for (const x of c.items) {
      if (!k[x.kind as Tur] || bekleyen.has(x.kind + x.key)) continue;
      if (x.data) k[x.kind as Tur][x.key] = { data: x.data, by: x.by }; else delete k[x.kind as Tur][x.key];
    }
    kur({ k, rev: c.rev, uyeler: uye, cevrimdisi: false, oturum: o.name === c.name ? o : Object.assign(o, { name: c.name }) });
  } catch (e: any) {
    if (e instanceof Hata && e.message === 'oturum_yok' && S.oturum === o) return sifirla();
    if (!S.cevrimdisi) kur({ cevrimdisi: true });
  }
}
export function sifirla() { canliKapat(); kur({ oturum: null, rev: 0, uyeler: [], k: BOS(), kuyruk: [], okundu: 0, bildirim: false }); }
export async function oturumAc(r: any) {
  sifirla(); kur({ oturum: r, okundu: Date.now() }); canliAc(); await esitle();
}
export async function ayril() { const o = S.oturum; if (o) await rpc('home_leave', { p_token: o.token }); sifirla(); }
export async function ben(p: { p_name?: string; p_photo?: string; p_chef?: string; p_home?: string; p_remove?: string }) {
  if (!S.oturum) return; await rpc('me_update', { p_token: S.oturum.token, ...p }); canliHaber(); await esitle();
}
/** Diğer üyelere push bildirimi; ulaşmazsa uygulamanın çalışmasını etkilemez. */
export function haberVer(title: string, body: string, url: string) {
  if (!S.oturum) return;
  fetch(`${SUNUCU}/functions/v1/bildir`, { method: 'POST', headers: { apikey: ANAHTAR, 'content-type': 'application/json' }, body: JSON.stringify({ token: S.oturum.token, title, body, url }) }).catch(() => {});
}

// Canlı kanal: içerik taşımaz, yalnızca "yenilik var" der.
let ws: WebSocket | null = null, kalp: any, yeniden: any, ref = 0;
const konu = () => 'realtime:' + S.oturum?.channel;
function yolla(event: string, payload: object, topic = konu()) { if (ws?.readyState === 1) ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref) })); }
function canliHaber() { yolla('broadcast', { type: 'broadcast', event: 'yeni', payload: {} }); }
function canliKapat() { clearInterval(kalp); clearTimeout(yeniden); const w = ws; ws = null; if (w) { w.onclose = null; w.close(); } }
function canliAc() {
  canliKapat(); if (!S.oturum) return;
  const w = new WebSocket(`${SUNUCU.replace('https', 'wss')}/realtime/v1/websocket?apikey=${ANAHTAR}&vsn=1.0.0`); ws = w;
  w.onopen = () => { yolla('phx_join', { config: { broadcast: { self: false } } }); kalp = setInterval(() => yolla('heartbeat', {}, 'phoenix'), 25000); };
  w.onmessage = (e) => { try { if (JSON.parse(String(e.data)).event === 'broadcast') esitle(); } catch {} };
  w.onclose = () => { clearInterval(kalp); if (ws === w) yeniden = setTimeout(canliAc, 6000); };
}
let basladi = false;
export async function basla() {
  if (basladi) return; basladi = true;
  await sunucuOku(); await arsivOku();
  try { const s = await AsyncStorage.getItem('durum'); if (s) { const x = JSON.parse(s); S = { ...S, ...x, k: { ...BOS(), ...x.k } }; } } catch {}
  kur({ hazir: true });
  const uyan = () => { if (S.oturum) { if (!ws) canliAc(); esitle(); } arsivTazele().then((y) => y && kur({ surum: S.surum + 1 })); };
  uyan();
  AppState.addEventListener('change', (d) => { if (d === 'active') uyan(); else if (d === 'background') canliKapat(); });
  setInterval(() => { if (AppState.currentState === 'active' && S.oturum) esitle(); }, 20000);
}

export const benKim = (s = S) => s.uyeler.find((u) => u.id === s.oturum?.me);
export const sefMi = (s = S) => !!benKim(s)?.chef;
export const uyeler = (s = S) => s.uyeler.filter((u) => !u.gone);
export const uye = (id: string, s = S) => s.uyeler.find((u) => u.id === id);
export const ayarlar = (s = S) => ({ kisi: 4, sira: ['corba', 'ana', 'pilav', 'salata', 'tatli'], ...(s.k.set.sofra?.data ?? {}) }) as { kisi: number; sira: string[] };
export const menu = (g: string, s = S) => s.k.menu[g]?.data as Menu | undefined;
let tOnbellek: { r: any; v: any; l: Tarif[]; h: Map<string, Tarif> } | null = null;
export function tarifler(s = S) {
  if (!tOnbellek || tOnbellek.r !== s.k.recipe || tOnbellek.v !== arsiv) {
    const l = [...Object.entries(s.k.recipe).map(([id, x]) => ({ ...x.data, id, benim: x.by }) as Tarif), ...arsiv.tarifler];
    tOnbellek = { r: s.k.recipe, v: arsiv, l, h: new Map(l.map((t) => [t.id, t])) };
  }
  return tOnbellek.l;
}
export const tarif = (id: string, s = S) => { tarifler(s); return tOnbellek!.h.get(id); };
export function puan(id: string, s = S) {
  const l = Object.entries(s.k.rating).filter(([k]) => k.split('|')[1] === id).map(([, x]) => x.data.s as number);
  return l.length ? { ort: l.reduce((a, b) => a + b, 0) / l.length, n: l.length } : null;
}
export const okunmayan = (s = S) => Object.values(s.k.msg).filter((m) => m.by !== s.oturum?.me && m.data.at > s.okundu).length;
