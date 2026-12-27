import { router } from 'expo-router';
import { View } from 'react-native';
import { sefMi, useDepo } from '../lib/depo';
import { kisiler, pay, porsiyon } from '../lib/kisiler';
import { R } from '../lib/tema';
import { Dugme, Hap, Kart, Sayac, T } from './parca';
/** O gün sofrada kimler var? Miktarlar buradaki kişilere göre hesaplanır. */
export function Kimler({ kisi, kim, set, baslik = 'Sofrada kimler var?' }: { kisi: number; kim?: string[]; set: (kisi: number, kim?: string[]) => void; baslik?: string }) {
  const s = useDepo(), l = kisiler(s), sec = l.filter((k) => kim?.includes(k.id)).map((k) => k.id), misafir = Math.max(0, kisi - sec.length);
  if (!l.length) return (
    <Kart style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><T b boy={20}>Kaç kişiyiz?</T><Sayac n={kisi} set={(n) => set(n)} cok={60} ad="kişi" /></View>
      {sefMi(s) && <Dugme kucuk tur="acik" ikon="kisi" ad="Kişileri isim isim ekle" onPress={() => router.push('/kisiler')} />}
    </Kart>);
  const degis = (y: string[], m: number) => { if (y.length + m > 0) set(y.length + m, y); };
  return (
    <Kart style={{ gap: 12 }}>
      <T b boy={20}>{baslik}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{l.map((k) => { const v = sec.includes(k.id); return <Hap key={k.id} ad={v ? `✓ ${k.ad}` : k.ad} secili={v} onPress={() => degis(v ? sec.filter((x) => x !== k.id) : [...sec, k.id], misafir)} />; })}</View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><T k>Misafir</T><Sayac en={0} cok={50} n={misafir} set={(n) => degis(sec, n)} /></View>
      <View style={{ backgroundColor: R.fistikAcik, borderRadius: 18, padding: 12 }}><T k orta boy={16}>{kisi} kişiye {porsiyon(pay(kisi, sec, s))} porsiyonluk yemek yeter</T></View>
    </Kart>
  );
}
