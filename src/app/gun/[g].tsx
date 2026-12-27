import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { besin } from '../../lib/arsiv';
import { gun, gunYaz, menu, sefMi, tarif, useDepo, uye, yaz } from '../../lib/depo';
import { menuKcal } from '../../lib/oner';
import { kisiler } from '../../lib/kisiler';
import { R } from '../../lib/tema';
import { MenuKolaj } from '../../ui/menukart';
import { Avatar, Bas, Bos, Dugme, Ekran, Giris, Kart, Resim, Rozet, T, Yildizlar } from '../../ui/parca';
function Yemek({ id, g }: { id: string; g: string }) {
  const s = useDepo(), t = tarif(id, s), key = `${g}|${id}|${s.oturum!.me}`, benim = s.k.rating[key]?.data, [not, setNot] = useState<string>(benim?.n ?? ''); if (!t) return null;
  const digerleri = Object.entries(s.k.rating).filter(([k]) => k.startsWith(`${g}|${id}|`) && k !== key);
  return (
    <Kart style={{ gap: 12 }}>
      <Bas etiket={t.ad} onPress={() => router.push(`/tarif/${id}?g=${g}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Resim kucuk t={t} style={{ width: 84, height: 84, borderRadius: 22 }} /><View style={{ flex: 1 }}><T b boy={20}>{t.ad}</T><T boy={14} renk={R.soluk}>Kişi başı {besin(t).kcal} kcal</T></View></Bas>
      {g <= gun() && <><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><T k style={{ flex: 1 }}>{benim ? 'Senin puanın' : 'Nasıldı?'}</T><Yildizlar n={benim?.s ?? 0} boy={30} sec={(n) => yaz('rating', key, { s: n, ...(not && { n: not }) })} /></View>
        {benim && <Giris value={not} onChangeText={setNot} onBlur={() => not !== (benim.n ?? '') && yaz('rating', key, { s: benim.s, ...(not.trim() && { n: not.trim() }) })} placeholder="Bir not bırak (tuzu azdı, efsaneydi…)" maxLength={200} />}</>}
      {digerleri.map(([k, x]) => <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Avatar u={uye(x.by, s)} boy={36} /><View style={{ flex: 1 }}><T k boy={15}>{uye(x.by, s)?.name}</T>{x.data.n && <T boy={15}>{x.data.n}</T>}</View><Yildizlar n={x.data.s} boy={16} /></View>)}
    </Kart>
  );
}
export default function Gun() {
  const { g } = useLocalSearchParams<{ g: string }>(), s = useDepo(), m = menu(g, s), sef = sefMi(s), kimler = m?.kim ? [...kisiler(s).filter((k) => m.kim!.includes(k.id)).map((k) => k.ad), ...(m.kisi > m.kim.length ? [`${m.kisi - m.kim.length} misafir`] : [])] : [];
  return (
    <Ekran geri baslik={gunYaz(g)}>
      {m ? <><MenuKolaj d={m.d} boy={240} /><View style={{ flexDirection: 'row', gap: 8 }}><Rozet ad={`${m.kisi} kişilik`} zemin={R.fistikAcik} /><Rozet ad={`Kişi başı ${menuKcal(m.d, s)} kcal`} /></View>{kimler.length > 0 && <T k>Sofrada: {kimler.join(', ')}</T>}{m.d.map((id) => <Yemek key={id} id={id} g={g} />)}</>
        : <Bos e="🍽️" ad={g < gun() ? 'Bu gün için kayıt yok' : 'Bu gün daha boş'} alt={g < gun() ? undefined : sef ? 'İstersen şimdiden menüsünü seç.' : 'İstediklerini şimdiden söyleyebilirsin.'} />}
      {g >= gun() && !m && <Dugme ad="Kaydırarak seç" ikon="kalp" onPress={() => router.push(`/oyla?g=${g}`)} />}
      {sef && <Dugme tur="acik" ikon="kalem" ad={m ? 'Menüyü değiştir' : g < gun() ? 'Ne yediğimizi ekle' : 'Menüye karar ver'} onPress={() => router.push(`/karar?g=${g}`)} />}
    </Ekran>
  );
}
