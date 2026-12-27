import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { arsiv, sade } from '../lib/arsiv';
import { R } from '../lib/tema';
import { T } from './parca';
/* Her adımın ne yapıldığını gösteren çizimler. Hangisinin kullanılacağı adımın yazısından anlaşılır. */
const K = '#5B3424', c = { stroke: K, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const Yuz = ({ x, y }: { x: number; y: number }) => <G><Circle cx={x - 11} cy={y} r={3} fill={K} /><Circle cx={x + 11} cy={y} r={3} fill={K} /><Path d={`M${x - 5} ${y + 4}q5 6 10 0`} {...c} strokeWidth={2.5} fill="none" /><Ellipse cx={x - 19} cy={y + 6} rx={4} ry={2.6} fill="#FF9C86" /><Ellipse cx={x + 19} cy={y + 6} rx={4} ry={2.6} fill="#FF9C86" /></G>;
const Alev = ({ x }: { x: number }) => <Path d={`M${x} 104c-8 0-9-8-4-14 1 3 3 3 3 0 0-4 2-6 4-8 1 6 7 9 6 15-1 5-4 7-9 7z`} fill="#F4794B" />;
const Buhar = ({ x }: { x: number }) => <Path d={`M${x} 32c-5-6 5-9 0-16`} stroke="#D9BBA6" strokeWidth={3.5} strokeLinecap="round" fill="none" />;
const Kase = ({ ic }: { ic: string }) => <G><Ellipse cx={60} cy={56} rx={42} ry={10} fill={ic} {...c} /><Path d="M18 56c0 26 16 42 42 42s42-16 42-42c-8 13-76 13-84 0z" fill="#fff" {...c} /><Yuz x={60} y={78} /></G>;
const C: Record<string, { ad: string; zemin: string; ic: ReactNode }> = {
  dogra: { ad: 'Doğra', zemin: R.fistikAcik, ic: <G><Rect x={14} y={68} width={92} height={26} rx={9} fill="#E8B98A" {...c} /><Circle cx={36} cy={60} r={11} fill="#EE6A50" {...c} /><Circle cx={58} cy={62} r={9} fill="#F6A05A" {...c} /><Circle cx={76} cy={63} r={7} fill="#F6A05A" {...c} /><Path d="M60 50 98 22c8 8 6 16 0 22L74 58z" fill="#EDF2F4" {...c} /><Path d="m52 56 9-7 9 11-9 6z" fill={K} {...c} /></G> },
  kavur: { ad: 'Kavur', zemin: R.seftaliAcik, ic: <G><Buhar x={40} /><Buhar x={60} /><Path d="M12 54h72c0 22-10 30-22 30H34c-12 0-22-8-22-30z" fill="#6D7A80" {...c} /><Path d="M84 58h28" stroke={K} strokeWidth={9} strokeLinecap="round" /><Ellipse cx={48} cy={54} rx={36} ry={8} fill="#F5B53F" {...c} /><Circle cx={36} cy={52} r={5} fill="#EE6A50" /><Circle cx={52} cy={54} r={5} fill="#6F9E55" /><Circle cx={64} cy={51} r={4} fill="#EE6A50" /><Alev x={36} /><Alev x={60} /></G> },
  pisir: { ad: 'Pişir', zemin: R.seftaliAcik, ic: <G><Buhar x={46} /><Buhar x={74} /><Path d="M22 46h76v34c0 8-6 12-12 12H34c-6 0-12-4-12-12z" fill="#EE6A50" {...c} /><Path d="M22 56H12M98 56h10" stroke={K} strokeWidth={7} strokeLinecap="round" /><Rect x={18} y={38} width={84} height={10} rx={5} fill="#FFD9C4" {...c} /><Yuz x={60} y={66} /><Alev x={46} /><Alev x={74} /></G> },
  firin: { ad: 'Fırına ver', zemin: R.balAcik, ic: <G><Rect x={18} y={16} width={84} height={86} rx={12} fill="#fff" {...c} /><Circle cx={34} cy={28} r={4} fill="#F4794B" /><Circle cx={48} cy={28} r={4} fill="#F4794B" /><Rect x={64} y={24} width={28} height={8} rx={4} fill="#F3E1D0" /><Rect x={28} y={42} width={64} height={48} rx={9} fill="#FFD27A" {...c} /><Path d="M36 74h48" {...c} /><Path d="M42 72c0-18 36-18 36 0z" fill="#D98B4A" {...c} /><Line x1={36} y1={36} x2={84} y2={36} {...c} /></G> },
  cirp: { ad: 'Karıştır', zemin: '#DDE6F6', ic: <G><Kase ic="#FFE7A8" /><Path d="M66 52 88 14" stroke={K} strokeWidth={6} strokeLinecap="round" /><Path d="M66 54c-12-4-10-18 4-22 8 8 6 18-4 22z" fill="none" {...c} /></G> },
  yogur: { ad: 'Yoğur, aç', zemin: '#F6E3F3', ic: <G><Ellipse cx={60} cy={80} rx={46} ry={16} fill="#FBE3B8" {...c} /><Yuz x={60} y={80} /><G transform="rotate(-14 60 46)"><Rect x={28} y={36} width={64} height={20} rx={10} fill="#E0A36B" {...c} /><Path d="M28 46H14M92 46h14" stroke={K} strokeWidth={8} strokeLinecap="round" /></G></G> },
  ez: { ad: 'Ez, blenderla', zemin: R.balAcik, ic: <G><Path d="M34 22h52l-7 52H41z" fill="#DDF0FA" {...c} /><Path d="M38 46h44l-4 28H42z" fill="#F6A05A" {...c} /><Rect x={32} y={12} width={56} height={11} rx={5} fill="#EE6A50" {...c} /><Path d="M38 76h44l6 24H32z" fill="#fff" {...c} /><Circle cx={60} cy={89} r={5} fill="#F4794B" /></G> },
  dinlen: { ad: 'Dinlendir', zemin: '#DDE6F6', ic: <G><Circle cx={60} cy={60} r={38} fill="#fff" {...c} /><Path d="M60 38v23l15 9" {...c} strokeWidth={4} fill="none" /><Yuz x={60} y={80} /><Path d="M30 24 20 34M90 24l10 10" {...c} strokeWidth={6} /></G> },
  sogut: { ad: 'Soğut', zemin: '#DDE6F6', ic: <G><Rect x={32} y={12} width={56} height={92} rx={12} fill="#CBE4F2" {...c} /><Path d="M32 44h56M40 26v8M40 54v14" {...c} /><Yuz x={62} y={74} /></G> },
  izgara: { ad: 'Izgara yap', zemin: R.seftaliAcik, ic: <G><Buhar x={40} /><Buhar x={80} /><Line x1={10} y1={50} x2={110} y2={50} {...c} strokeWidth={4} />{[30, 48, 66, 84].map((x, i) => <Rect key={x} x={x - 7} y={41} width={15} height={18} rx={5} fill={i % 2 ? '#6F9E55' : '#B5603F'} {...c} />)}<Path d="M20 70h80l-9 20H29z" fill="#6D7A80" {...c} /><Alev x={46} /><Alev x={72} /></G> },
  sar: { ad: 'Doldur, sar', zemin: R.fistikAcik, ic: <G>{[34, 56, 78].map((y, i) => <G key={y}><Rect x={24 + i * 4} y={y} width={68} height={19} rx={9.5} fill="#8DB56F" {...c} /><Path d={`M${40 + i * 4} ${y + 2}v15M${72 + i * 4} ${y + 2}v15`} stroke="#5E8A45" strokeWidth={2.5} /></G>)}</G> },
  dok: { ad: 'Üstüne dök', zemin: R.gulAcik, ic: <G><G transform="rotate(28 70 30)"><Path d="M52 14h38v24c0 6-4 9-9 9H61c-5 0-9-3-9-9z" fill="#fff" {...c} /></G><Path d="M50 38c-3 10-2 18-2 26" stroke="#F4794B" strokeWidth={7} strokeLinecap="round" /><Ellipse cx={56} cy={84} rx={44} ry={13} fill="#fff" {...c} /><Path d="M32 80c0-18 46-18 46 0z" fill="#F5B53F" {...c} /></G> },
  yika: { ad: 'Yıka, süz', zemin: '#DDE6F6', ic: <G><Path d="M42 12h28v16" {...c} strokeWidth={8} fill="none" />{[62, 70, 78].map((x) => <Line key={x} x1={x} y1={34} x2={x} y2={48} stroke="#5E93B8" strokeWidth={4} strokeLinecap="round" />)}<Path d="M18 56h84c0 26-16 40-42 40S18 82 18 56z" fill="#CBE4F2" {...c} />{[40, 60, 80].map((x) => <Circle key={x} cx={x} cy={72} r={3.5} fill={K} />)}</G> },
  servis: { ad: 'Servis et', zemin: R.fistikAcik, ic: <G><Ellipse cx={60} cy={74} rx={48} ry={17} fill="#fff" {...c} /><Path d="M32 70c0-26 56-26 56 0z" fill="#F4794B" {...c} /><Yuz x={60} y={62} /><Path d="M58 46c-8-8 0-16 8-16 0 8-2 14-8 16z" fill="#6F9E55" {...c} /></G> },
};
const KURAL: [string, RegExp][] = [
  ['firin', /derece|firinda|firina/], ['izgara', /izgara|mangal|sise diz|siste|korde/], ['kavur', /kavur|kizart|cevir|muhurle|sote|tavada|tavaya|karamel/], ['yogur', /yogur|hamur|merdane|oklava|ince ac|incecik ac/],
  ['ez', /blender|puruzsuz|\bez\b|ezil|ezip|cek\b|dov/], ['pisir', /pisir|kayna|hasla|koyulas|demle|erit|isit|yumusayana/], ['sar', /\bsar\b|sarip|doldur|kapat|katla|rulo/], ['dogra', /dogra|dilim|\boy\b|soy|\bkes\b|rendele|ayikla|kiy\b|\bbol\b/],
  ['cirp', /cirp|karistir|harmanla|yedir|kopurt|marine/], ['yika', /yika|suz|islat/], ['sogut', /sogut|dolap|buzluk|dondur/], ['dinlen', /dinlen|beklet|mayalan|cektir/], ['dok', /dok|gezdir|\bsur\b|serp|ele\b|kapla|\byay\b|diz/], ['servis', /servis|susle/],
];
const EMOJI: Record<string, string> = { sogan: '🧅', sarimsak: '🧄', havuc: '🥕', patates: '🥔', domates: '🍅', biber: '🫑', patlican: '🍆', brokoli: '🥦', ispanak: '🥬', lahana: '🥬', marul: '🥬', misir: '🌽', mantar: '🍄', bezelye: '🫛', fasulye: '🫘', nohut: '🫘', mercimek: '🫘', salatalik: '🥒', zeytin: '🫒', limon: '🍋', portakal: '🍊', elma: '🍎', muz: '🍌', cilek: '🍓', visne: '🍒', kabak: '🎃', kiyma: '🥩', kofte: '🧆', kusbasi: '🥩', eti: '🥩', tavuk: '🍗', balik: '🐟', hamsi: '🐟', somon: '🐟', levrek: '🐟', yumurta: '🥚', sut: '🥛', yogurt: '🥣', peynir: '🧀', kasar: '🧀', tereyag: '🧈', yag: '🫗', ekmek: '🍞', un: '🌾', bulgur: '🌾', pirinc: '🍚', makarna: '🍝', seker: '🍬', serbet: '🍯', bal: '🍯', cikolata: '🍫', kakao: '🍫', ceviz: '🌰', findik: '🌰', fistik: '🥜', badem: '🌰', maydanoz: '🌿', nane: '🌿', dereotu: '🌿', tuz: '🧂', baharat: '🧂', su: '💧' };
export function adimBul(metin: string) {
  const m = sade(metin), kel = m.split(/[^a-z]+/).filter(Boolean);
  const yap = KURAL.map(([k, r]) => [k, m.search(r)] as const).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1]).slice(0, 3).map((x) => x[0]);
  const e = [...new Set(Object.entries(EMOJI).map(([k, v]) => [v, kel.findIndex((w) => (k.length < 4 ? w === k || (w.startsWith(k) && w.length <= k.length + 3 && /^(yi|yu|un|a|i|u|lu|ya|la|li|da|ini|unu)$/.test(w.slice(k.length))) : w.startsWith(k)))] as const).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1]).map((x) => x[0]))].slice(0, 6);
  return { yap: yap.length ? yap : ['cirp'], e };
}
export function AdimResmi({ metin, boy = 92 }: { metin: string; boy?: number }) {
  const { yap, e } = adimBul(metin);
  return (
    <View style={{ gap: 8 }} accessible accessibilityLabel={yap.map((k) => C[k].ad).join(', ')}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{yap.map((k) => <View key={k} style={{ backgroundColor: C[k].zemin, borderRadius: 24, paddingHorizontal: 8, paddingTop: 6, paddingBottom: 8, alignItems: 'center' }}><Svg width={boy} height={boy} viewBox="0 0 120 112">{C[k].ic}</Svg><T b boy={boy > 100 ? 17 : 14}>{C[k].ad}</T></View>)}</View>
      {e.length > 0 && <T boy={boy > 100 ? 34 : 24} style={{ letterSpacing: 5, lineHeight: boy > 100 ? 44 : 32 }}>{e.join('')}</T>}
    </View>
  );
}
