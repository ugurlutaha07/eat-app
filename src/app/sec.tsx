import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ara, KATLAR } from '../lib/arsiv';
import { tarifler, useDepo } from '../lib/depo';
import { secildi } from '../lib/sec';
import { R } from '../lib/tema';
import { geriGit, Giris, Hap, T, TarifSatir, Yuvar } from '../ui/parca';
export default function Sec() {
  const p = useLocalSearchParams<{ kat?: string }>(), s = useDepo(), i = useSafeAreaInsets(), [q, setQ] = useState(''), [k, setK] = useState(p.kat ?? '');
  const l = ara(tarifler(s).filter((t) => !k || t.kat === k), q);
  return (
    <View style={{ flex: 1, backgroundColor: R.zemin, paddingTop: Math.max(18, i.top) }}>
      <View style={{ paddingHorizontal: 18, gap: 12, paddingBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}><T b boy={26} style={{ flex: 1 }}>Bir yemek seç</T><Yuvar ikon="carpi" etiket="Kapat" onPress={geriGit} /></View>
        <Giris value={q} onChangeText={setQ} placeholder="Yemek ya da malzeme ara" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -18, paddingHorizontal: 18 }}><Hap ad="Hepsi" secili={!k} onPress={() => setK('')} />{KATLAR.map((x) => <Hap key={x.id} ad={`${x.e} ${x.ad}`} secili={k === x.id} onPress={() => setK(x.id)} />)}</ScrollView>
      </View>
      <FlatList data={l} keyExtractor={(t) => t.id} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: i.bottom + 24, gap: 12 }} renderItem={({ item }) => <TarifSatir t={item} onPress={() => { secildi(item.id); geriGit(); }} />} ListEmptyComponent={<T orta renk={R.soluk}>Böyle bir yemek bulamadık.</T>} />
    </View>
  );
}
