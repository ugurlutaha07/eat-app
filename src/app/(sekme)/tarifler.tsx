import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ara, besin, KATLAR, type Tarif } from '../../lib/arsiv';
import { puan, tarifler, useDepo } from '../../lib/depo';
import { OZEL } from '../../lib/oner';
import { golge, R } from '../../lib/tema';
import { Bas, Giris, Hap, Resim, T, Yildizlar, Yuvar } from '../../ui/parca';

const SUZ: [string, string, (t: Tarif) => boolean][] = [['d', '🍕 Dünya mutfağı', (t) => t.et.includes('dunya')], ['s', 'Sağlıklı', (t) => t.et.includes('saglikli')], ['h', '30 dakikada', (t) => t.hz + t.ps <= 30], ['e', 'Etsiz', (t) => t.et.includes('etsiz')], ['a', '300 kcal altı', (t) => besin(t).kcal <= 300], ['c', 'Çocuklar sever', (t) => t.et.includes('cocuk')], ['u', 'Bütçe dostu', (t) => t.et.includes('ekonomik')], ['b', 'Bizim tarifler', (t) => !!t.benim]];
export default function Tarifler() {
  const s = useDepo(), i = useSafeAreaInsets(), [q, setQ] = useState(''), [k, setK] = useState(''), [f, setF] = useState('');
  const l = useMemo(() => { const z = SUZ.find((x) => x[0] === f); return ara(tarifler(s).filter((t) => (!k || t.kat === k) && (!z || z[2](t))), q); }, [s, q, k, f]);
  const ust = (
    <View style={{ gap: 14, paddingBottom: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><View style={{ flex: 1 }}><T b boy={28}>Tarifler</T><T boy={15} renk={R.soluk}>{tarifler(s).length} tarif, hepsi elinin altında</T></View><Yuvar ikon="arti" etiket="Kendi tarifini ekle" zemin={R.seftaliKoyu} renk={R.beyaz} boy={52} onPress={() => router.push('/ekle')} /></View>
      <Giris value={q} onChangeText={setQ} placeholder="Yemek ya da malzeme ara" returnKeyType="search" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}><Hap ad="Hepsi" secili={!k} onPress={() => setK('')} />{KATLAR.map((x) => <Hap key={x.id} ad={`${x.e} ${x.ad}`} secili={k === x.id} onPress={() => setK(k === x.id ? '' : x.id)} />)}</ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}>{SUZ.map((x) => <Hap key={x[0]} ad={x[1]} renk={R.fistikAcik} secili={f === x[0]} onPress={() => setF(f === x[0] ? '' : x[0])} />)}</ScrollView>
      {!q && !k && !f && <View style={{ flexDirection: 'row', gap: 10 }}>{Object.entries(OZEL).map(([id, o]) => <Bas key={id} etiket={`${o.ad} menüleri`} onPress={() => router.push(`/ozel/${id}` as any)} style={{ flex: 1, backgroundColor: o.renk, borderRadius: 24, padding: 14 }}><T boy={30}>{o.e}</T><T b boy={18}>{o.ad}</T><T boy={13} renk={R.soluk}>{o.alt}</T></Bas>)}</View>}
    </View>
  );
  return (
    <FlatList data={l} numColumns={2} keyExtractor={(t) => t.id} ListHeaderComponent={ust} keyboardShouldPersistTaps="handled" initialNumToRender={8} style={{ backgroundColor: R.zemin }}
      columnWrapperStyle={{ gap: 12 }} contentContainerStyle={{ paddingTop: i.top + 12, paddingHorizontal: 18, paddingBottom: 30, gap: 12 }}
      ListEmptyComponent={<T orta renk={R.soluk} style={{ padding: 30 }}>{f === 'b' ? 'Kendi tarifini eklemek için yukarıdaki artıya dokun.' : 'Böyle bir tarif bulamadık.'}</T>}
      renderItem={({ item: t }) => { const p = puan(t.id, s); return (
        <Bas etiket={t.ad} onPress={() => router.push(`/tarif/${t.id}`)} style={[{ flex: 1, maxWidth: '50%', backgroundColor: R.kart, borderRadius: 26, padding: 8 }, golge]}>
          <Resim t={t} style={{ aspectRatio: 1.08, borderRadius: 19 }} /><View style={{ padding: 7, gap: 2 }}><T b boy={17} numberOfLines={2}>{t.ad}</T><T boy={13} renk={R.soluk}>{besin(t).kcal} kcal · {t.hz + t.ps} dk</T>{p && <Yildizlar n={p.ort} boy={14} />}</View>
        </Bas>); }} />
  );
}
