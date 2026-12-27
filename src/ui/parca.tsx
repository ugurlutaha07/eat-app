import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextProps, type TextInputProps, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { besin, katBul, type Tarif } from '../lib/arsiv';
import { puan, useDepo, type Uye } from '../lib/depo';
import { useFoto } from '../lib/foto';
import { F, golge, R, renkSec } from '../lib/tema';
import { Ikon, type IkonAd } from './ikon';

export const T = ({ b, k, boy = 16, renk = R.yazi, orta, style, ...p }: TextProps & { b?: boolean; k?: boolean; boy?: number; renk?: string; orta?: boolean }) => (
  <Text maxFontSizeMultiplier={1.4} {...p} style={[{ fontFamily: b ? F.b : k ? F.k : F.n, fontSize: boy, color: renk, lineHeight: boy * (b ? 1.22 : 1.4) }, orta && { textAlign: 'center' }, style]} />
);
const APress = Animated.createAnimatedComponent(Pressable);
export function Bas({ children, style, onPress, etiket, kapali, secili, rol = 'button' }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; etiket?: string; kapali?: boolean; secili?: boolean; rol?: any }) {
  const [b, k] = useState(false);
  return (
    <APress accessibilityRole={rol} accessibilityLabel={etiket} accessibilityState={{ disabled: kapali, selected: secili }} disabled={kapali} onPressIn={() => k(true)} onPressOut={() => k(false)} onPress={onPress} hitSlop={6}
      style={[style, { transform: [{ scale: b ? 0.97 : 1 }], opacity: kapali ? 0.45 : 1, transitionProperty: ['transform', 'opacity'], transitionDuration: 130 } as any]}>{children}</APress>
  );
}
export function Dugme({ ad, onPress, ikon, tur = 'ana', kapali, kucuk, style }: { ad: string; onPress?: () => void; ikon?: IkonAd; tur?: 'ana' | 'yesil' | 'acik' | 'bos'; kapali?: boolean; kucuk?: boolean; style?: StyleProp<ViewStyle> }) {
  const [z, y] = { ana: [R.seftaliKoyu, R.beyaz], yesil: [R.fistikKoyu, R.beyaz], acik: [R.seftaliAcik, R.seftaliKoyu], bos: ['transparent', R.soluk] }[tur];
  return (
    <Bas onPress={onPress} kapali={kapali} etiket={ad} style={[{ backgroundColor: z, borderRadius: 99, minHeight: kucuk ? 44 : 56, paddingHorizontal: kucuk ? 18 : 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, style]}>
      {ikon && <Ikon ad={ikon} boy={kucuk ? 18 : 22} renk={y} />}<T b boy={kucuk ? 16 : 19} renk={y} style={{ flexShrink: 1 }} orta>{ad}</T>
    </Bas>
  );
}
export const Yuvar = ({ ikon, onPress, etiket, renk = R.yazi, zemin = R.kart, boy = 46 }: { ikon: IkonAd; onPress?: () => void; etiket: string; renk?: string; zemin?: string; boy?: number }) => (
  <Bas onPress={onPress} etiket={etiket} style={[{ width: boy, height: boy, borderRadius: boy / 2, backgroundColor: zemin, alignItems: 'center', justifyContent: 'center' }, zemin === R.kart && golge]}><Ikon ad={ikon} boy={boy * 0.48} renk={renk} /></Bas>
);
export const Kart = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ backgroundColor: R.kart, borderRadius: 28, padding: 18 }, golge, style]}>{children}</View>;
export const Hap = ({ ad, secili, onPress, renk }: { ad: string; secili?: boolean; onPress?: () => void; renk?: string }) => (
  <Bas onPress={onPress} secili={secili} etiket={ad} style={{ backgroundColor: secili ? R.seftaliKoyu : renk ?? R.kart, borderRadius: 99, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center', borderWidth: 1.5, borderColor: secili ? R.seftaliKoyu : R.cizgi }}><T k boy={15} renk={secili ? R.beyaz : R.yazi}>{ad}</T></Bas>
);
export const Rozet = ({ ad, zemin = R.balAcik, renk = R.yazi }: { ad: string; zemin?: string; renk?: string }) => <View style={{ backgroundColor: zemin, borderRadius: 99, paddingHorizontal: 11, paddingVertical: 4 }}><T k boy={13} renk={renk}>{ad}</T></View>;
export const Giris = ({ style, ...p }: TextInputProps) => (
  <TextInput placeholderTextColor={R.soluk} maxFontSizeMultiplier={1.3} {...p} style={[{ backgroundColor: R.kart, borderRadius: 20, borderWidth: 1.5, borderColor: R.cizgi, paddingHorizontal: 18, paddingVertical: 14, fontFamily: F.n, fontSize: 17, color: R.yazi, minHeight: 54 }, Platform.OS === 'web' && ({ outlineColor: R.seftali } as any), style]} />
);
export function Avatar({ u, boy = 40, cerceve }: { u?: Uye; boy?: number; cerceve?: string }) {
  const f = useFoto(u?.photo), ad = u?.name ?? '?';
  return (
    <View accessibilityLabel={ad} style={{ width: boy, height: boy, borderRadius: boy / 2, backgroundColor: renkSec(u?.id ?? ad), alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: cerceve ? 3 : 0, borderColor: cerceve }}>
      {f ? <Image source={{ uri: f }} style={StyleSheet.absoluteFill} contentFit="cover" /> : <T b boy={boy * 0.46} renk={R.beyaz}>{ad[0]?.toLocaleUpperCase('tr')}</T>}
    </View>
  );
}
export function OzelFoto({ id, style, sigdir }: { id: string; style?: any; sigdir?: boolean }) {
  const u = useFoto(id); return <View style={[{ backgroundColor: R.balAcik, overflow: 'hidden' }, style]}>{u && <Image source={{ uri: u }} style={StyleSheet.absoluteFill} contentFit={sigdir ? 'contain' : 'cover'} />}</View>;
}
/** Tarifin görseli: kendi tariflerimizde aile fotoğrafı, arşivde videonun kapağı (doğrudan YouTube'dan). */
export function Resim({ t, style, children, kucuk, genis }: { t?: Tarif; style?: any; children?: ReactNode; kucuk?: boolean; genis?: boolean }) {
  const k = katBul(t?.kat ?? 'ana');
  return (
    <View style={[{ backgroundColor: k.renk, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text style={{ fontSize: 40 }}>{k.e}</Text>
      {t?.foto ? <OzelFoto id={t.foto} style={StyleSheet.absoluteFill} /> : t?.v ? <Image source={{ uri: `https://i.ytimg.com/vi/${t.v}/${kucuk ? 'mq' : 'maxres'}default.jpg` }} placeholder={kucuk ? undefined : { uri: `https://i.ytimg.com/vi/${t.v}/mqdefault.jpg` }} placeholderContentFit="cover" recyclingKey={t.v} style={[StyleSheet.absoluteFill, genis && { transform: [{ scale: 1.3 }], transformOrigin: '88% 50%' }]} contentFit="cover" contentPosition={{ left: `${t.p ?? 54}%`, top: '50%' }} cachePolicy="disk" transition={150} accessibilityLabel={t.ad} /> : null}
      {children}
    </View>
  );
}
export const Yildizlar = ({ n, boy = 18, sec }: { n: number; boy?: number; sec?: (n: number) => void }) => (
  <View style={{ flexDirection: 'row', gap: sec ? 6 : 1 }} accessibilityLabel={`${n.toFixed(1)} yıldız`}>
    {[1, 2, 3, 4, 5].map((i) => sec ? <Bas key={i} etiket={`${i} yıldız`} onPress={() => sec(i)}><Ikon ad="yildiz" boy={boy} renk={i <= n ? R.bal : '#E4D2C2'} dolu={i <= n} /></Bas> : <Ikon key={i} ad="yildiz" boy={boy} renk={i <= Math.round(n) ? R.bal : '#E4D2C2'} dolu={i <= Math.round(n)} />)}
  </View>
);
export function TarifSatir({ t, onPress, sag, alt }: { t: Tarif; onPress?: () => void; sag?: ReactNode; alt?: string }) {
  const b = besin(t), s = useDepo(), p = puan(t.id, s);
  return (
    <Bas onPress={onPress ?? (() => router.push(`/tarif/${t.id}`))} etiket={t.ad} style={[{ backgroundColor: R.kart, borderRadius: 24, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 14 }, golge]}>
      <Resim kucuk t={t} style={{ width: 82, height: 82, borderRadius: 18 }} />
      <View style={{ flex: 1, gap: 2 }}><T b boy={18} numberOfLines={2}>{t.ad}</T><T boy={14} renk={R.soluk}>{alt ?? `${b.kcal} kcal · ${t.hz + t.ps} dk`}</T>{p && <Yildizlar n={p.ort} boy={14} />}</View>
      {sag}
    </Bas>
  );
}
export function Ekran({ baslik, alt, geri, sag, children, sabit, dolgu = 18 }: { baslik?: string; alt?: string; geri?: boolean; sag?: ReactNode; children: ReactNode; sabit?: ReactNode; dolgu?: number }) {
  const i = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: R.zemin }}>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: i.top + 12, paddingHorizontal: dolgu, paddingBottom: i.bottom + (sabit ? 120 : 40), gap: 16 }}>
        {(baslik || geri) && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {geri && <Yuvar ikon="geri" etiket="Geri" onPress={geriGit} />}
          <View style={{ flex: 1 }}><T b boy={28} accessibilityRole="header">{baslik}</T>{alt ? <T boy={15} renk={R.soluk}>{alt}</T> : null}</View>{sag}
        </View>}
        {children}
      </ScrollView>
      {sabit && <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingTop: 12, paddingBottom: i.bottom + 14, backgroundColor: R.zemin, borderTopWidth: 1, borderColor: R.cizgi }}>{sabit}</View>}
    </View>
  );
}
export const geriGit = () => { if (router.canGoBack()) router.back(); else router.replace('/'); };
export const Bos = ({ e, ad, alt, children }: { e: string; ad: string; alt?: string; children?: ReactNode }) => <Kart style={{ alignItems: 'center', gap: 8, paddingVertical: 32 }}><Text style={{ fontSize: 52 }}>{e}</Text><T b boy={21} orta>{ad}</T>{alt && <T orta renk={R.soluk}>{alt}</T>}{children}</Kart>;
export const Sayac = ({ n, set, en = 1, cok = 30, ad }: { n: number; set: (n: number) => void; en?: number; cok?: number; ad?: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
    <Yuvar ikon="eksi" etiket="Bir kişi azalt" boy={44} zemin={R.seftaliAcik} renk={R.seftaliKoyu} onPress={() => n > en && set(n - 1)} /><T b boy={20} orta style={{ minWidth: 64 }}>{n}{ad ? ` ${ad}` : ''}</T><Yuvar ikon="arti" etiket="Bir kişi artır" boy={44} zemin={R.seftaliAcik} renk={R.seftaliKoyu} onPress={() => n < cok && set(n + 1)} />
  </View>
);
export function sor(baslik: string, metin: string, onay: string, f: () => void) {
  if (Platform.OS === 'web') { if (confirm(`${baslik}\n\n${metin}`)) f(); }
  else Alert.alert(baslik, metin, [{ text: 'Vazgeç', style: 'cancel' }, { text: onay, style: 'destructive', onPress: f }]);
}
export const bilgi = (b: string, m = '') => Platform.OS === 'web' ? alert(m ? `${b}\n\n${m}` : b) : Alert.alert(b, m);
