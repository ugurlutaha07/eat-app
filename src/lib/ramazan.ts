import { gun, tarih } from './depo';
/** İl merkezleri: enlem, boylam. Vakitler telefonda hesaplanır, konum izni ve internet gerekmez. */
const I = `Adana 37 35.32,Adıyaman 37.76 38.28,Afyonkarahisar 38.76 30.54,Ağrı 39.72 43.05,Aksaray 38.37 34.03,Amasya 40.65 35.83,Ankara 39.93 32.86,Antalya 36.9 30.7,Ardahan 41.11 42.7,Artvin 41.18 41.82,Aydın 37.85 27.85,Balıkesir 39.65 27.88,Bartın 41.64 32.34,Batman 37.89 41.13,Bayburt 40.26 40.23,Bilecik 40.15 29.98,Bingöl 38.88 40.5,Bitlis 38.4 42.11,Bolu 40.73 31.61,Burdur 37.72 30.29,Bursa 40.19 29.06,Çanakkale 40.15 26.41,Çankırı 40.6 33.62,Çorum 40.55 34.95,Denizli 37.78 29.09,Diyarbakır 37.91 40.23,Düzce 40.84 31.16,Edirne 41.68 26.56,Elazığ 38.68 39.22,Erzincan 39.75 39.49,Erzurum 39.9 41.27,Eskişehir 39.78 30.52,Gaziantep 37.07 37.38,Giresun 40.91 38.39,Gümüşhane 40.46 39.48,Hakkâri 37.57 43.74,Hatay 36.2 36.16,Iğdır 39.92 44.05,Isparta 37.76 30.55,İstanbul 41.01 28.98,İzmir 38.42 27.14,Kahramanmaraş 37.58 36.93,Karabük 41.2 32.63,Karaman 37.18 33.22,Kars 40.6 43.1,Kastamonu 41.38 33.78,Kayseri 38.73 35.49,Kilis 36.72 37.12,Kırıkkale 39.85 33.52,Kırklareli 41.74 27.22,Kırşehir 39.15 34.16,Kocaeli 40.77 29.92,Konya 37.87 32.48,Kütahya 39.42 29.98,Malatya 38.35 38.31,Manisa 38.61 27.43,Mardin 37.31 40.74,Mersin 36.8 34.63,Muğla 37.22 28.36,Muş 38.73 41.49,Nevşehir 38.62 34.71,Niğde 37.97 34.68,Ordu 40.98 37.88,Osmaniye 37.07 36.25,Rize 41.02 40.52,Sakarya 40.77 30.4,Samsun 41.29 36.33,Siirt 37.93 41.94,Sinop 42.03 35.15,Sivas 39.75 37.02,Şanlıurfa 37.16 38.79,Şırnak 37.52 42.46,Tekirdağ 40.98 27.51,Tokat 40.31 36.55,Trabzon 41 39.72,Tunceli 39.11 39.55,Uşak 38.67 29.41,Van 38.49 43.38,Yalova 40.65 29.27,Yozgat 39.82 34.81,Zonguldak 41.46 31.8`;
export const ILLER: Record<string, [number, number]> = Object.fromEntries(I.split(',').map((x) => { const [ad, e, b] = x.trim().split(' '); return [ad, [+e, +b]]; }));
export type Ramazan = { acik: boolean; il: string; iftar: number; sahur: number };
const r = Math.PI / 180;
/** Diyanet yöntemi: imsak güneş 18° aşağıdayken, akşam gün batımından 7 dakika sonra (temkin). */
export function vakitler(g: string, il: string) {
  const [en, boy] = ILLER[il] ?? ILLER['İstanbul'], t = tarih(g), gece = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
  const hesap = (aci: number, yon: 1 | -1) => {
    let ut = 12 - boy / 15 + yon * 6;
    for (let i = 0; i < 3; i++) {
      const D = gece / 864e5 + 2440587.5 + ut / 24 - 2451545, m = (357.529 + 0.98560028 * D) * r, q = 280.459 + 0.98564736 * D, L = (q + 1.915 * Math.sin(m) + 0.02 * Math.sin(2 * m)) * r, e = 23.439 * r;
      const sa = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / r / 15, dek = Math.asin(Math.sin(e) * Math.sin(L)), denk = ((((q / 15 - sa) % 24) + 36) % 24) - 12;
      const h = Math.acos((Math.sin(aci * r) - Math.sin(en * r) * Math.sin(dek)) / (Math.cos(en * r) * Math.cos(dek))) / r / 15;
      ut = 12 - boy / 15 - denk + yon * h;
    }
    return ut * 36e5 + gece;
  };
  const dk = (x: number) => new Date(Math.round(x / 6e4) * 6e4);
  return { imsak: dk(hesap(-18, -1)), iftar: dk(hesap(-0.833, 1) + 7 * 6e4) };
}
export const saatYaz = (d: Date) => d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
/** Sıradaki vakit: imsak, iftar ya da yarının imsağı. */
export function siradaki(il: string, simdi = Date.now()) {
  const b = vakitler(gun(), il), y = vakitler(gun(1), il);
  const [ad, an] = simdi < b.imsak.getTime() ? ['Sahurun bitmesine', b.imsak] as const : simdi < b.iftar.getTime() ? ['İftara', b.iftar] as const : ['Sahurun bitmesine', y.imsak] as const;
  const dk = Math.max(0, Math.ceil((an.getTime() - simdi) / 6e4));
  return { ad, kalan: [dk >= 60 && `${Math.floor(dk / 60)} saat`, (dk % 60 || dk < 60) && `${dk % 60} dakika`].filter(Boolean).join(' '), iftar: b.iftar, imsak: simdi < b.imsak.getTime() ? b.imsak : y.imsak };
}
