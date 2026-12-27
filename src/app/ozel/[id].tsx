import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { gun, gunYaz, haberVer, menu, sefMi, tarif, useDepo } from '../../lib/depo';
import { menuKaydet, menuKcal, OZEL } from '../../lib/oner';
import { Kimler } from '../../ui/kimler';
import { pay, varsayilan } from '../../lib/kisiler';
import { R } from '../../lib/tema';
import { MenuKolaj } from '../../ui/menukart';
import { Bas, Dugme, Ekran, Hap, Kart, Rozet, sor, T } from '../../ui/parca';
export default function Ozel() {
  const { id } = useLocalSearchParams<{ id: string }>(), s = useDepo(), o = OZEL[id] ?? OZEL.misafir, [kisi, setKisi] = useState(id === 'ramazan' ? varsayilan(s).kisi : Math.max(varsayilan(s).kisi, 8)), [kim, setKim] = useState(varsayilan(s).kim), [g, setG] = useState(gun());
  const koy = (d: string[]) => { const f = () => { menuKaydet([[g, d]], kisi, kim); haberVer(`${gunYaz(g)} menü belli oldu ${o.e}`, d.map((x) => tarif(x)?.ad).join(', '), `/gun/${g}`); router.push(`/gun/${g}`); }; if (menu(g, s)) sor('Bu günün menüsü var', 'Yerine bunu koyalım mı?', 'Değiştir', f); else f(); };
  return (
    <Ekran geri baslik={`${o.e} ${o.ad}`} alt={o.alt}>
      <Kimler kisi={kisi} kim={kim} set={(k, l) => { setKisi(k); setKim(l); }} />
      {sefMi(s) && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}>{Array.from({ length: 14 }, (_, x) => gun(x)).map((x) => <Hap key={x} ad={gunYaz(x)} secili={x === g} onPress={() => setG(x)} />)}</ScrollView>}
      {o.menu.map(([ad, l]) => { const d = l.filter((x) => tarif(x, s)); return d.length < 2 ? null : (
        <Kart key={ad} style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}><T b boy={22} style={{ flex: 1 }}>{ad}</T><Rozet ad={`${menuKcal(d, s)} kcal`} /></View><MenuKolaj d={d} boy={180} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{d.map((x) => <Bas key={x} etiket={tarif(x, s)!.ad} onPress={() => router.push(`/tarif/${x}?kisi=${pay(kisi, kim, s)}`)}><Rozet ad={tarif(x, s)!.ad} zemin={o.renk} /></Bas>)}</View>
          {sefMi(s) && <Dugme kucuk ad={`${gunYaz(g)} bunu yapalım`} onPress={() => koy(d)} />}
        </Kart>); })}
    </Ekran>
  );
}
