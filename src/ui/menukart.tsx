import { router } from 'expo-router';
import { View } from 'react-native';
import { besin, katBul } from '../lib/arsiv';
import { tarif, useDepo, type Menu } from '../lib/depo';
import { menuKcal } from '../lib/oner';
import { R } from '../lib/tema';
import { Bas, Resim, Rozet, T } from './parca';
/** Bir günün menüsü: büyük ana görsel, yanında diğer yemekler. */
export function MenuKolaj({ d, boy = 210 }: { d: string[]; boy?: number }) {
  const s = useDepo(), l = d.map((x) => tarif(x, s)).filter(Boolean) as any[], sira = [...l].sort((a, b) => (b.kat === 'ana' ? 1 : 0) - (a.kat === 'ana' ? 1 : 0));
  return (
    <View style={{ flexDirection: 'row', gap: 5, height: boy, borderRadius: 22, overflow: 'hidden' }}>
      <Resim t={sira[0]} style={{ flex: 1.7 }} />
      {sira.length > 1 && <View style={{ flex: 1, gap: 5 }}>{sira.slice(1, 4).map((t) => <Resim genis key={t.id} t={t} style={{ flex: 1 }} />)}</View>}
    </View>
  );
}
export function MenuListe({ m, g }: { m: Menu; g: string }) {
  const s = useDepo();
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Rozet ad={`${m.kisi} kişilik`} zemin={R.fistikAcik} /><Rozet ad={`Kişi başı ${menuKcal(m.d, s)} kcal`} /></View>
      {m.d.map((id) => { const t = tarif(id, s); return t ? (
        <Bas key={id} etiket={t.ad} onPress={() => router.push(`/tarif/${id}?g=${g}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}>
          <Resim kucuk t={t} style={{ width: 54, height: 54, borderRadius: 16 }} /><View style={{ flex: 1 }}><T b boy={18}>{t.ad}</T><T boy={14} renk={R.soluk}>{katBul(t.kat).ad} · {besin(t).kcal} kcal</T></View>
        </Bas>) : null; })}
    </View>
  );
}
