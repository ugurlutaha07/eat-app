import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Switch, View } from 'react-native';
import { ramazanKur } from '../lib/bildirim';
import { sade } from '../lib/arsiv';
import { kur, useDepo } from '../lib/depo';
import { ILLER, saatYaz, siradaki, type Ramazan } from '../lib/ramazan';
import { R } from '../lib/tema';
import { Dugme, Giris, Hap, Kart, T } from './parca';
const GECE = '#2F3D66';
export function RamazanKarti() {
  const { ramazan: z } = useDepo(), [, tik] = useState(0);
  useEffect(() => { const a = setInterval(() => tik((x) => x + 1), 15000); return () => clearInterval(a); }, []);
  const v = siradaki(z.il);
  return (
    <Kart style={{ backgroundColor: GECE, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><T boy={40} style={{ lineHeight: 50 }}>🌙</T><View style={{ flex: 1 }}><T boy={15} renk="#C9D4F2">{v.ad} · {z.il}</T><T b boy={27} renk="#FFF5EA">{v.kalan}</T></View></View>
      <View style={{ flexDirection: 'row', gap: 10 }}>{([['İftar', v.iftar], ['İmsak', v.imsak]] as const).map(([a, d]) => <View key={a} style={{ flex: 1, backgroundColor: 'rgba(255,255,255,.12)', borderRadius: 18, padding: 10, alignItems: 'center' }}><T boy={14} renk="#C9D4F2">{a}</T><T b boy={22} renk="#FFF5EA">{saatYaz(d)}</T></View>)}</View>
      <Dugme kucuk tur="acik" ikon="kap" ad="İftar menüleri" onPress={() => router.push('/ozel/ramazan')} />
    </Kart>
  );
}
export function RamazanAyari() {
  const s = useDepo(), z = s.ramazan, [q, setQ] = useState('');
  const yaz = (p: Partial<Ramazan>) => { kur({ ramazan: { ...z, ...p } }); ramazanKur().catch(() => {}); };
  const bul = q.trim() ? Object.keys(ILLER).filter((x) => sade(x).startsWith(sade(q.trim())) && x !== z.il).slice(0, 6) : [];
  const sure = (ad: string, k: 'iftar' | 'sahur', l: number[]) => <View style={{ gap: 8 }}><T k>{ad}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{[0, ...l].map((d) => <Hap key={d} ad={!d ? 'Kapalı' : d === 60 ? '1 saat' : d === 90 ? '1 buçuk saat' : d === 120 ? '2 saat' : `${d} dakika`} secili={z[k] === d} onPress={() => yaz({ [k]: d })} />)}</View></View>;
  return (
    <Kart style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><View style={{ flex: 1 }}><T b boy={20}>🌙 Ramazan</T><T boy={15} renk={R.soluk}>İftar ve sahur saatleri, iftarlık öneriler</T></View><Switch accessibilityLabel="Ramazan düzeni" value={z.acik} trackColor={{ true: R.fistik, false: R.cizgi }} thumbColor={R.beyaz} onValueChange={(acik) => yaz({ acik })} /></View>
      {z.acik && <>
        <T k>Şehrin: {z.il}</T>
        <Giris value={q} onChangeText={setQ} placeholder="Şehrini değiştir" autoCorrect={false} />
        {bul.length > 0 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{bul.map((x) => <Hap key={x} ad={x} onPress={() => { yaz({ il: x }); setQ(''); }} />)}</View>}
        {Platform.OS !== 'web' && <>{sure('İftar hazırlığını ne kadar önce hatırlatalım?', 'iftar', [30, 60, 90, 120])}{sure('Sahura ne kadar kala uyandıralım?', 'sahur', [30, 45, 60, 90])}{!s.bildirim && <T boy={14} renk={R.gul}>Hatırlatmalar için aşağıdan bildirimleri aç.</T>}</>}
        <T boy={13} renk={R.soluk}>Saatler il merkezine göre hesaplanır, birkaç dakika oynayabilir. Orucunu açarken ezanı esas al.</T>
      </>}
    </Kart>
  );
}
