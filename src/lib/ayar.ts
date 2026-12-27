import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
// Sunucu bilgisi depoda durmaz: .env.local dosyasından, davet bağlantısından ya da ilk açılış ekranından gelir.
export let SUNUCU = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export let ANAHTAR = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '';
/** Davet bağlantısıyla gelen sofra kodu. */
export let davetKodu = '';
export const YAYIN = process.env.EXPO_PUBLIC_SITE || 'https://ugurlutaha07.github.io/eat-app';
const TABAN = Platform.OS === 'web' && typeof location !== 'undefined' ? location.origin + (process.env.EXPO_BASE_URL || '') : YAYIN;
export const SITE = TABAN.replace(/\/$/, '');
export function sunucuKur(adres: string, anahtar: string, kod = '') {
  const a = adres.trim().replace(/\/+$/, ''), k = anahtar.trim();
  if (!/^https:\/\/[\w.-]+$/.test(a) || !k || /^sb_secret_/.test(k)) return false;
  SUNUCU = a; ANAHTAR = k; AsyncStorage.setItem('sunucu', JSON.stringify([a, k, kod])).catch(() => {}); return true;
}
/** Bilgiler adresin # kısmında taşınır; bu kısım hiçbir siteye gönderilmez. */
export const davetBaglantisi = (kod: string) => `${YAYIN}/#aile=${btoa([SUNUCU, ANAHTAR, kod].join('|')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
export async function sunucuOku() {
  if (Platform.OS === 'web') try {
    const h = (window as any).__davet as string | undefined;
    if (h) { const [a, k, kod] = atob(h.replace(/-/g, '+').replace(/_/g, '/')).split('|'); if (sunucuKur(a, k, kod)) { davetKodu = kod ?? ''; return; } }
  } catch {}
  if (!SUNUCU) try { const x = JSON.parse((await AsyncStorage.getItem('sunucu')) ?? 'null'); if (x) [SUNUCU, ANAHTAR, davetKodu = ''] = x; } catch {}
}
