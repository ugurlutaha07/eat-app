import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { arsiv, gramYaz, olcuYaz } from '../../lib/arsiv';
import { zamanlaBitti, zamanlaIptal } from '../../lib/bildirim';
import { tarif, useDepo } from '../../lib/depo';
import { R } from '../../lib/tema';
import { AdimResmi } from '../../ui/cizim';
import { Bas, Dugme, geriGit, Kart, sor, T, Yuvar } from '../../ui/parca';

type Sayim = { son: number; kalan: number; acik: boolean; bil: string | null; caldi?: boolean };
const yazSure = (sn: number) => `${sn >= 3600 ? Math.floor(sn / 3600) + ':' : ''}${String(Math.floor((sn % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(sn % 60)).padStart(2, '0')}`;
function cal() {
  if (Platform.OS !== 'web') { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); return; }
  try { const c = new AudioContext(); [0, 0.35, 0.7].forEach((d) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.value = 0.25; o.connect(g).connect(c.destination); o.start(c.currentTime + d); o.stop(c.currentTime + d + 0.2); }); } catch {}
}
export default function Pisir() {
  useKeepAwake();
  const p = useLocalSearchParams<{ id: string; kisi?: string }>(), s = useDepo(), i = useSafeAreaInsets(), t = tarif(p.id, s);
  const [n, setN] = useState(-1), [z, setZ] = useState<Record<number, Sayim>>({}), [, tik] = useState(0), ref = useRef(z); ref.current = z;
  useEffect(() => {
    const a = setInterval(() => {
      const l = Object.entries(ref.current); if (!l.some(([, x]) => x.acik)) return;
      const biten = l.filter(([, x]) => x.acik && x.son <= Date.now());
      if (biten.length) { cal(); setZ((e) => { const y = { ...e }; biten.forEach(([k]) => { y[+k] = { ...y[+k], acik: false, kalan: 0, caldi: true }; }); return y; }); } else tik((x) => x + 1);
    }, 500);
    return () => { clearInterval(a); Object.values(ref.current).forEach((x) => x.acik && zamanlaIptal(x.bil)); };
  }, []);
  if (!t) return null;
  const kat = (Number(p.kisi) || t.kisi) / t.kisi, bas = async (k: number, sn: number) => { const son = Date.now() + sn * 1000; setZ((e) => ({ ...e, [k]: { son, kalan: sn, acik: true, bil: null } })); const bil = await zamanlaBitti(sn, `${t.ad}: ${k + 1}. adım tamam.`); setZ((e) => { if (e[k]?.son !== son) { zamanlaIptal(bil); return e; } return { ...e, [k]: { ...e[k], bil } }; }); };
  const dur = (k: number) => { const x = z[k]; zamanlaIptal(x.bil); setZ({ ...z, [k]: { ...x, acik: false, son: 0, bil: null, kalan: Math.max(0, (x.son - Date.now()) / 1000) } }); };
  const a = t.adim[n], x = z[n], kalan = x ? (x.acik ? Math.max(0, (x.son - Date.now()) / 1000) : x.kalan) : (a?.[1] ?? 0) * 60, diger = Object.entries(z).filter(([k, y]) => +k !== n && (y.acik || y.caldi));
  return (
    <View style={{ flex: 1, backgroundColor: R.zemin, paddingTop: i.top + 10, paddingBottom: i.bottom + 16, paddingHorizontal: 20, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Yuvar ikon="carpi" etiket="Pişirmeden çık" onPress={() => Object.values(z).some((y) => y.acik) ? sor('Çıkılsın mı?', 'Çalışan sayaç duracak.', 'Çık', geriGit) : geriGit()} /><T b boy={20} style={{ flex: 1 }} numberOfLines={1}>{t.ad}</T><T k boy={16} renk={R.soluk}>{n < 0 ? 'Hazırlık' : `${n + 1} / ${t.adim.length}`}</T></View>
      <View style={{ flexDirection: 'row', gap: 5 }}>{t.adim.map((_, q) => <View key={q} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: q <= n ? R.seftali : R.cizgi }} />)}</View>
      {diger.map(([k, y]) => <Bas key={k} etiket={`${+k + 1}. adımın sayacı`} onPress={() => setN(+k)} style={{ backgroundColor: y.caldi ? R.gulAcik : R.fistikAcik, borderRadius: 18, padding: 12 }}><T k orta>{+k + 1}. adım: {y.caldi ? 'süre doldu!' : yazSure(Math.max(0, (y.son - Date.now()) / 1000))}</T></Bas>)}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: n < 0 ? 'flex-start' : 'center', gap: 24, paddingVertical: 10 }}>
        {n < 0 ? <><T b boy={30}>Önce malzemeleri çıkaralım</T>{t.m.map(([k, g], q) => <View key={k + q} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><T boy={21} style={{ flex: 1 }}>{arsiv.malzemeler[k]?.ad}</T><T k boy={21}>{olcuYaz(k, g * kat) || gramYaz(k, g * kat)}</T></View>)}</> : <>
          <AdimResmi metin={a[0]} boy={104} />
          <T b boy={29} style={{ lineHeight: 40 }}>{a[0]}</T>
          {a[1] > 0 && <Kart style={{ alignItems: 'center', gap: 12, backgroundColor: x?.caldi ? R.gulAcik : R.kart }}><T b boy={64} style={{ fontVariant: ['tabular-nums'], lineHeight: 76 }}>{x?.caldi ? 'Tamam!' : yazSure(Math.ceil(kalan))}</T><View style={{ flexDirection: 'row', gap: 10 }}>{x?.acik ? <Dugme kucuk tur="acik" ikon="dur" ad="Durdur" onPress={() => dur(n)} /> : <Dugme kucuk tur="yesil" ikon="oynat" ad={x?.caldi ? 'Yeniden başlat' : x ? 'Devam et' : 'Süreyi başlat'} onPress={() => bas(n, x && !x.caldi ? x.kalan : a[1] * 60)} />}{x && !x.acik && !x.caldi && <Dugme kucuk tur="bos" ad="Sıfırla" onPress={() => { const y = { ...z }; delete y[n]; setZ(y); }} />}</View></Kart>}
        </>}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10 }}>{n >= 0 && <Dugme tur="acik" ad="Geri" onPress={() => setN(n - 1)} style={{ flex: 1 }} />}<Dugme style={{ flex: 2 }} tur={n === t.adim.length - 1 ? 'yesil' : 'ana'} ad={n < 0 ? 'Hazırım' : n === t.adim.length - 1 ? 'Afiyet olsun!' : 'Sonraki adım'} onPress={() => n === t.adim.length - 1 ? geriGit() : setN(n + 1)} /></View>
    </View>
  );
}
