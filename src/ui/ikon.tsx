import Svg, { Path } from 'react-native-svg';
const Y = {
  ev: 'M4 11 12 4l8 7v7a2 2 0 0 1-2 2h-3v-5H9v5H6a2 2 0 0 1-2-2z', kitap: 'M12 7v13M12 7C10 5.3 7 5 4 5.5v12.6c3-.5 6-.2 8 1.9 2-2.1 5-2.4 8-1.9V5.5C17 5 14 5.3 12 7z',
  takvim: 'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM8 3v4M16 3v4M4 10h16', sohbet: 'M20 11.5a7.5 7.5 0 0 1-11 6.6L4 20l1.7-4.4A7.5 7.5 0 1 1 20 11.5z',
  sepet: 'M4 9h16l-1.5 9a2 2 0 0 1-2 1.7h-9a2 2 0 0 1-2-1.7zM8 9l3-5M16 9l-3-5', kalp: 'M12 20s-8-4.8-8-10.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.6C20 15.2 12 20 12 20z',
  carpi: 'M6 6l12 12M18 6 6 18', tik: 'M5 12.5l4.5 4.5L19 7.5', arti: 'M12 5v14M5 12h14', eksi: 'M5 12h14', geri: 'M15 5l-7 7 7 7', ileri: 'M9 5l7 7-7 7', ara: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  saat: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.5l3 1.5', alev: 'M12 3c1 4 5 5.500 5 10.500A5 5 0 0 1 7 14c0-2 1-3 2-4 .3 1.300 1 2 1.800 2C10.500 9 10.500 6 12 3z', kisi: 'M12 4.500a3.800 3.800 0 1 0 0 7.600 3.800 3.800 0 0 0 0-7.600zM4.500 20c.6-3.600 3.700-5.500 7.500-5.500s6.900 1.900 7.500 5.500',
  foto: 'M5 8h3l1.500-2.500h5L16 8h3a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 19 19H5a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 5 8zM12 10a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600z', gonder: 'M4 12l16-7-6 15-3-6.500z',
  yildiz: 'M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z', sef: 'M7 14.500A4 4 0 1 1 8.500 7a4 4 0 0 1 7 0A4 4 0 1 1 17 14.500V19H7zM7 16.500h10', oynat: 'M8 5.500v13l10.500-6.500z', dur: 'M8 6v12M16 6v12',
  yenile: 'M19 8a7.500 7.500 0 1 0 .8 6M19.500 4v4.500H15', sil: 'M5 7h14M10 4h4M7 7l1 13h8l1-13', kalem: 'M5 19l1-4L16 5l3 3L9 18z', kopya: 'M9 9h10v11H9zM15 9V4H5v11h4', kap: 'M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM9 3v3M15 3v3M2.500 10h19',
  zil: 'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4', cikis: 'M14 5H6v14h8M10 12h10M17 9l3 3-3 3', disari: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5',
};
export type IkonAd = keyof typeof Y;
export const Ikon = ({ ad, boy = 24, renk = '#4A2C20', dolu, kalin = 2.2 }: { ad: IkonAd; boy?: number; renk?: string; dolu?: boolean; kalin?: number }) => (
  <Svg width={boy} height={boy} viewBox="0 0 24 24" fill={dolu ? renk : 'none'}><Path d={Y[ad]} stroke={renk} strokeWidth={kalin} strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
