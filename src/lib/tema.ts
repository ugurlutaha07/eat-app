import { Platform } from 'react-native';
export const R = {
  zemin: '#FFF5EA', kart: '#FFFFFF', yazi: '#4A2C20', soluk: '#8F7164', cizgi: '#F3E1D0',
  seftali: '#F4794B', seftaliKoyu: '#C4501F', seftaliAcik: '#FFE3D3', fistik: '#6F9E55', fistikKoyu: '#47702F', fistikAcik: '#E5F1DA',
  bal: '#F5B53F', balAcik: '#FFF0CC', gul: '#D9566B', gulAcik: '#FCE0E4', beyaz: '#FFFFFF',
};
export const F = { b: 'EatBaloo', n: 'Nunito_600SemiBold', k: 'Nunito_800ExtraBold' };
export const golge = Platform.select<any>({
  web: { boxShadow: '0 8px 24px rgba(160,90,50,.13)' },
  ios: { shadowColor: '#A05A32', shadowOpacity: 0.14, shadowRadius: 14, shadowOffset: { width: 0, height: 7 } },
  default: { elevation: 3 },
});
export const RENKLER = ['#F4794B', '#6F9E55', '#D9566B', '#E0962A', '#5E93B8', '#A371B0', '#4E9C8E', '#B5703F'];
export const renkSec = (s: string) => RENKLER[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % RENKLER.length];
