import { besin, type Tarif } from './arsiv';
import { ayarlar, oku, yaz } from './depo';
/** Evdeki kişiler. Yalnızca şef (oturumu kuran telefon) ekler ve değiştirir. */
export type Kisi = { id: string; ad: string; boy: number; kilo: number; yas: number; cins: 'k' | 'e' };
export const kisiler = (s = oku()): Kisi[] => s.k.set.kisiler?.data.l ?? [];
export const kisiYaz = (l: Kisi[]) => yaz('set', 'kisiler', { l });
/** Günlük enerji ihtiyacı: yetişkinde Mifflin-St Jeor, 18 yaş altında Schofield; hafif hareketli bir gün. */
export function ihtiyac(k: Kisi) {
  const e = k.cins === 'e';
  const taban = k.yas >= 18 ? 10 * k.kilo + 6.25 * k.boy - 5 * k.yas + (e ? 5 : -161)
    : k.yas >= 10 ? (e ? 17.686 * k.kilo + 658.2 : 13.384 * k.kilo + 692.6) : k.yas >= 3 ? (e ? 22.706 * k.kilo + 504.3 : 20.315 * k.kilo + 485.9) : (e ? 59.512 * k.kilo - 30.4 : 58.317 * k.kilo - 31.1);
  return Math.round((taban * 1.45) / 50) * 50;
}
/** 1 = tarifteki bir porsiyon (günde 2000 kcal alan biri). */
export const oran = (k: Kisi) => Math.min(1.6, Math.max(0.35, Math.round(ihtiyac(k) / 100) / 20));
export const pay = (kisi: number, kim?: string[], s = oku()) => {
  const l = kisiler(s).filter((k) => kim?.includes(k.id)); if (!l.length) return kisi;
  return Math.round((l.reduce((a, k) => a + oran(k), 0) + Math.max(0, kisi - l.length)) * 20) / 20;
};
export const varsayilan = (s = oku()) => { const l = kisiler(s); return l.length ? { kisi: l.length, kim: l.map((k) => k.id) } : { kisi: ayarlar(s).kisi, kim: undefined as string[] | undefined }; };
export const tabak = (t: Tarif, k: Kisi) => Math.round((besin(t).gram * oran(k)) / 10) * 10;
export const porsiyon = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
