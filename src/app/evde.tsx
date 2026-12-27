import { useState } from 'react';
import { View } from 'react-native';
import { arsiv, REYON, sade } from '../lib/arsiv';
import { tarifler, useDepo, yaz } from '../lib/depo';
import { eksikler, HEP_VAR, sonYenen } from '../lib/oner';
import { R } from '../lib/tema';
import { Bos, Dugme, Ekran, Giris, Hap, T, TarifSatir } from '../ui/parca';
export default function Evde() {
  const s = useDepo(), [q, setQ] = useState(''), [g, setG] = useState(false), say = Object.keys(s.k.pantry).length;
  if (g) {
    const l = tarifler(s).map((t) => ({ t, e: eksikler(t, s) })).filter((x) => x.e.length <= 3 && x.t.m.length > 2).sort((a, b) => a.e.length - b.e.length || sonYenen(b.t.id) - sonYenen(a.t.id));
    return (
      <Ekran baslik="Bunları yapabiliriz" alt={`Evdeki ${say} malzemeye göre`} geri sabit={<Dugme tur="acik" ad="Malzemeleri düzenle" ikon="kalem" onPress={() => setG(false)} />}>
        {!l.length && <Bos e="🧺" ad="Biraz daha malzeme işaretle" alt="Soğan, yağ, salça gibi temel şeyleri de seçmeyi unutma." />}
        {[0, 1, 2, 3].map((n) => { const x = l.filter((y) => y.e.length === n).slice(0, 25); return x.length ? <View key={n} style={{ gap: 12 }}><T b boy={22}>{n ? `${n} malzeme eksik` : 'Hemen yapılır 🎉'}</T>{x.map(({ t, e }) => <TarifSatir key={t.id} t={t} alt={n ? `Eksik: ${e.map((k) => arsiv.malzemeler[k]?.ad.toLocaleLowerCase('tr')).join(', ')}` : undefined} />)}</View> : null; })}
      </Ekran>);
  }
  return (
    <Ekran geri baslik="Evde ne var?" alt="Dolabındakilere dokun, sana yemek bulalım." sabit={<Dugme ad={say ? `${say} malzemeyle ne yapılır?` : 'Önce malzeme seç'} kapali={!say} ikon="ara" onPress={() => setG(true)} />}>
      <Giris value={q} onChangeText={setQ} placeholder="Malzeme ara" />
      {Object.entries(REYON).map(([r, ad]) => { const l = Object.entries(arsiv.malzemeler).filter(([k, m]) => m.r === r && !HEP_VAR.has(k) && sade(m.ad).includes(sade(q))); return l.length ? <View key={r} style={{ gap: 10 }}><T b boy={20}>{ad}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{l.map(([k, m]) => <Hap key={k} ad={m.ad} secili={!!s.k.pantry[k]} onPress={() => yaz('pantry', k, s.k.pantry[k] ? null : { v: 1 })} />)}</View></View> : null; })}
    </Ekran>
  );
}
