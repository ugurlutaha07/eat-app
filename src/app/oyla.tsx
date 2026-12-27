import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { arsiv, besin, katBul, type Kat, type Tarif } from '../lib/arsiv';
import { ayarlar, benKim, gun, gunYaz, haberVer, oku, puan, sefMi, tarif, useDepo, yaz } from '../lib/depo';
import { deste, eksikler, oylar, sevmeyenler } from '../lib/oner';
import { golge, R } from '../lib/tema';
import { Avatar, Dugme, Ekran, geriGit, Kart, Resim, Rozet, T, TarifSatir, Yildizlar, Yuvar } from '../ui/parca';

const CIK = Easing.bezier(0.23, 1, 0.32, 1);
function KartIc({ t, g }: { t: Tarif; g: string }) {
  const s = useDepo(), b = besin(t), p = puan(t.id, s), seven = oylar(g, t.id, s).filter((x) => x.v! > 0 && x.u.id !== s.oturum?.me), istemez = sevmeyenler(t, s).filter((u) => u.id !== s.oturum?.me), ek = Object.keys(s.k.pantry).length > 3 ? eksikler(t, s) : null;
  return (
    <View style={{ flex: 1, backgroundColor: R.kart, borderRadius: 36, overflow: 'hidden' }}>
      <Resim t={t} style={{ flex: 1 }}>
        {seven.length > 0 && <View style={{ position: 'absolute', top: 16, left: 16, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: R.kart, borderRadius: 99, padding: 5, paddingRight: 14 }}>{seven.slice(0, 3).map((x) => <Avatar key={x.u.id} u={x.u} boy={30} />)}<T k boy={14}>istiyor</T></View>}
      </Resim>
      <View style={{ padding: 20, gap: 8 }}>
        <T b boy={29} numberOfLines={2}>{t.ad}</T><T boy={16} renk={R.soluk} numberOfLines={2}>{t.ack}</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, alignItems: 'center' }}>
          <Rozet ad={`${b.kcal} kcal`} /><Rozet ad={`${t.hz + t.ps} dk`} zemin={R.fistikAcik} />{t.et.includes('saglikli') && <Rozet ad="Sağlıklı" zemin={R.fistikAcik} renk={R.fistikKoyu} />}
          {ek && <Rozet ad={ek.length ? `${ek.length} malzeme eksik` : 'Hepsi evde var'} zemin={ek.length ? R.seftaliAcik : R.fistikAcik} />}{p && <Yildizlar n={p.ort} />}
        </View>
        {istemez.length > 0 && <T boy={14} renk={R.gul}>{istemez.map((u) => u.name).join(', ')} pek sevmez: {t.m.map((x) => x[0]).filter((k) => istemez.some((u) => (s.k.dislike[u.id]?.data.m ?? []).includes(k))).map((k) => arsiv.malzemeler[k]?.ad.toLocaleLowerCase('tr')).join(', ')}</T>}
      </View>
    </View>
  );
}
function UstKart({ t, g, x, bitti }: { t: Tarif; g: string; x: SharedValue<number>; bitti: (v: number) => void }) {
  const { width } = useWindowDimensions(), en = Math.min(width, 560), y = useSharedValue(0), sakin = useReducedMotion();
  const pan = Gesture.Pan().activeOffsetX([-10, 10]).onUpdate((e) => { x.set(e.translationX); y.set(e.translationY * 0.35); }).onEnd((e) => {
    const yon = Math.abs(e.velocityX) > 650 ? Math.sign(e.velocityX) : Math.abs(e.translationX) > en * 0.28 ? Math.sign(e.translationX) : 0;
    if (yon && yon === Math.sign(e.translationX)) x.set(withTiming(yon * en * 1.35, { duration: 220, easing: CIK }, (f) => { if (f) scheduleOnRN(bitti, yon); }));
    else { x.set(withSpring(0, { duration: 400, dampingRatio: 0.8, velocity: e.velocityX })); y.set(withSpring(0, { duration: 400, dampingRatio: 0.8 })); }
  });
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { translateY: y.get() }, { rotate: sakin ? '0deg' : `${interpolate(x.get(), [-en, 0, en], [-14, 0, 14])}deg` }] }));
  const ev = useAnimatedStyle(() => ({ opacity: interpolate(x.get(), [20, en * 0.25], [0, 1], 'clamp') })), ha = useAnimatedStyle(() => ({ opacity: interpolate(x.get(), [-en * 0.25, -20], [1, 0], 'clamp') }));
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[StyleSheet.absoluteFill, golge, { borderRadius: 36 }, st, Platform.OS === 'web' && ({ touchAction: 'none', userSelect: 'none', cursor: 'grab' } as any)]}>
        <KartIc t={t} g={g} />
        <Animated.View style={[z.damga, { left: 22, borderColor: R.fistikKoyu, transform: [{ rotate: '-10deg' }] }, ev]}><T b boy={30} renk={R.fistikKoyu}>Olsun!</T></Animated.View>
        <Animated.View style={[z.damga, { right: 22, borderColor: R.gul, transform: [{ rotate: '10deg' }] }, ha]}><T b boy={30} renk={R.gul}>Geç</T></Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}
const z = StyleSheet.create({ damga: { position: 'absolute', top: 70, backgroundColor: R.kart, borderWidth: 4, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 4 } });

export default function Oyla() {
  const { g = gun(), kat } = useLocalSearchParams<{ g?: string; kat?: string }>(), s = useDepo(), i = useSafeAreaInsets();
  const sira = useMemo(() => (kat ? [kat] : ayarlar(oku()).sira) as Kat[], [kat]);
  const [adim, setAdim] = useState(0), [liste, setListe] = useState<Tarif[]>(() => deste(sira[0], g)), [n, setN] = useState(0), [son, setSon] = useState<string | null>(null);
  const x = useSharedValue(0), { width } = useWindowDimensions();
  const k = katBul(sira[adim]), t = liste[n], me = s.oturum!.me, begen = Object.entries(s.k.vote).filter(([a, b]) => a.startsWith(g + '|') && a.endsWith(me) && b.data.v > 0).map(([a]) => a.split('|')[1]);
  const gec = (a: number) => {
    setSon(null); setN(0); setAdim(a);
    if (a < sira.length) setListe(deste(sira[a], g));
    else if (begen.length && !sefMi(oku())) haberVer(`${benKim(oku())?.name} oyunu verdi`, `İstedikleri: ${begen.map((d) => tarif(d)?.ad).filter(Boolean).slice(0, 5).join(', ')}`, `/karar?g=${g}`);
  };
  const oy = (v: number) => {
    x.set(0); if (!t) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    yaz('vote', `${g}|${t.id}|${me}`, { v }); setSon(t.id); setN(n + 1);
  };
  const at = (v: number) => { if (x.get() !== 0) return; x.set(withTiming(v * Math.min(width, 560) * 1.35, { duration: 240, easing: CIK }, (f) => { if (f) scheduleOnRN(oy, v); })); };
  const arka = useAnimatedStyle(() => { const p = Math.min(1, Math.abs(x.get()) / 200); return { transform: [{ scale: 0.94 + p * 0.06 }], opacity: 0.6 + p * 0.4 }; });

  if (adim >= sira.length) return (
    <Ekran geri baslik="Oyların hazır!" alt={gunYaz(g)} sabit={sefMi(s) ? <Dugme ad="Menüye karar ver" ikon="sef" tur="yesil" onPress={() => router.replace(`/karar?g=${g}`)} /> : <Dugme ad="Tamam" onPress={geriGit} />}>
      {begen.length ? <><T boy={17} renk={R.soluk}>{sefMi(s) ? 'Şimdi menüyü sen belirleyeceksin.' : 'Şefimiz bunları görecek ve menüye karar verecek.'}</T>{begen.map((id) => { const r = tarif(id, s); return r ? <TarifSatir key={id} t={r} sag={<Yuvar ikon="carpi" etiket={`${r.ad} oyunu geri al`} zemin={R.gulAcik} renk={R.gul} boy={44} onPress={() => yaz('vote', `${g}|${id}|${me}`, null)} />} /> : null; })}</> : <T boy={18}>Bu sefer hiçbirini beğenmedin. Geri dönüp yeni önerilere bakabilirsin.</T>}
      <Dugme tur="acik" ad="Biraz daha bakayım" ikon="yenile" onPress={() => gec(0)} />
    </Ekran>
  );
  return (
    <View style={{ flex: 1, backgroundColor: k.renk, paddingTop: i.top + 10, paddingBottom: i.bottom + 14, paddingHorizontal: 18, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Yuvar ikon="carpi" etiket="Kapat" onPress={geriGit} />
        <View style={{ flex: 1 }}><T b boy={26}>{k.e} {k.soru}</T></View>
        <Dugme kucuk tur="bos" ad={adim + 1 < sira.length ? 'Sıradaki' : 'Bitir'} onPress={() => gec(adim + 1)} style={{ backgroundColor: R.kart }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>{sira.map((q, a) => <View key={q} style={{ flex: 1, height: 7, borderRadius: 4, backgroundColor: a <= adim ? R.seftali : 'rgba(255,255,255,.75)' }} />)}</View>
      <View style={{ flex: 1 }}>
        {t ? <>
          {liste[n + 1] && <Animated.View key={liste[n + 1].id + 'a'} style={[StyleSheet.absoluteFill, arka]}><KartIc t={liste[n + 1]} g={g} /></Animated.View>}
          <UstKart key={t.id} t={t} g={g} x={x} bitti={oy} />
        </> : <Kart style={{ flex: 1, justifyContent: 'center', gap: 14 }}><T boy={56} orta style={{ lineHeight: 70 }}>{k.e}</T><T b boy={25} orta>{k.ad} tamam!</T><Dugme ad={adim + 1 < sira.length ? `Sıradaki: ${katBul(sira[adim + 1]).ad}` : 'Sonucu gör'} onPress={() => gec(adim + 1)} /><Dugme tur="acik" kucuk ad="Bunlardan daha göster" onPress={() => { setListe(deste(sira[adim], g)); setN(0); }} /></Kart>}
      </View>
      {t && <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 20 }}>
        <Yuvar ikon="yenile" etiket="Son oyu geri al" boy={52} renk={son ? R.soluk : R.cizgi} onPress={() => { if (son) { yaz('vote', `${g}|${son}|${me}`, null); setN(n - 1); setSon(null); } }} />
        <Yuvar ikon="carpi" etiket="Bunu geç" boy={76} renk={R.gul} onPress={() => at(-1)} />
        <Yuvar ikon="arti" etiket="Bu olsun" boy={76} zemin={R.fistikKoyu} renk={R.beyaz} onPress={() => at(1)} />
        <Yuvar ikon="kitap" etiket="Tarife bak" boy={52} renk={R.soluk} onPress={() => router.push(`/tarif/${t.id}`)} />
      </View>}
    </View>
  );
}
