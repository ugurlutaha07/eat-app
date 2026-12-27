import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { besin, KATLAR, katBul, type Kat, type Tarif } from '../lib/arsiv';
import { ayarlar, gun, gunYaz, haberVer, menu, oku, sefMi, tarif, tarifler, useDepo } from '../lib/depo';
import { adaylar, menuKaydet, menuKcal, onerMenu, oylar, skor } from '../lib/oner';
import { secimAl } from '../lib/sec';
import { Kimler } from '../ui/kimler';
import { varsayilan } from '../lib/kisiler';
import { golge, R } from '../lib/tema';
import { Ikon } from '../ui/ikon';
import { Avatar, Bas, Bos, Dugme, Ekran, geriGit, Resim, sor, T } from '../ui/parca';

export default function Karar() {
  const { g = gun() } = useLocalSearchParams<{ g?: string }>(), s = useDepo(), eski = menu(g, s);
  const [d, setD] = useState<string[]>(eski?.d ?? []), [kisi, setKisi] = useState(eski?.kisi ?? varsayilan(s).kisi), [kim, setKim] = useState(eski ? eski.kim : varsayilan(s).kim), [tur, setTur] = useState(0);
  const kcal = menuKcal(d, s), cevir = (id: string) => setD(d.includes(id) ? d.filter((x) => x !== id) : [...d, id]);
  if (!sefMi(s)) return <Ekran geri baslik="Menü"><Bos e="👩‍🍳" ad="Kararı şefimiz veriyor" alt="Sen kaydırıp istediklerini söyle, menü belli olunca haberin olur." /></Ekran>;
  const kaydet = () => {
    menuKaydet([[g, d]], kisi, kim);
    if (d.length) haberVer(`${gunYaz(g)} menü belli oldu 🍽️`, d.map((x) => tarif(x)?.ad).join(', '), g === gun() ? '/' : `/gun/${g}`);
    geriGit();
  };
  const siralar = [...new Set([...ayarlar(s).sira, ...KATLAR.filter((k) => adaylar(k.id, g, s).length || d.some((x) => tarif(x, s)?.kat === k.id)).map((k) => k.id)])] as Kat[];
  return (
    <Ekran geri baslik="Menüye karar ver" alt={gunYaz(g)} sabit={<View style={{ gap: 8 }}><T orta k boy={15}>{d.length ? `${d.length} çeşit · kişi başı ${kcal} kcal` : 'Beğendiklerine dokun'}</T><Dugme tur="yesil" ikon="tik" ad={eski ? 'Menüyü güncelle' : 'Menüyü onayla'} kapali={!d.length} onPress={kaydet} /></View>}>
      <Kimler kisi={kisi} kim={kim} set={(k, l) => { setKisi(k); setKim(l); }} />
      <Dugme kucuk tur="acik" ikon="yenile" ad="Benim yerime sen seç" onPress={() => { setTur(tur + 1); setD(onerMenu(g, new Set(), 't' + tur, oku())); }} />
      {siralar.map((k) => {
        const oylu = adaylar(k, g, s), var_ = new Set(oylu.map((x) => x.t.id));
        const ek = tarifler(s).filter((t) => t.kat === k && !var_.has(t.id) && !d.includes(t.id)).map((t) => [t, skor(t, g, s)] as const).sort((a, b) => b[1] - a[1]).slice(0, 5).map((x) => x[0]);
        const secili = d.map((x) => tarif(x, s)).filter((t): t is Tarif => !!t && t.kat === k && !var_.has(t.id));
        return (
          <View key={k} style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}><T b boy={21} style={{ flex: 1 }}>{katBul(k).e} {katBul(k).ad}</T><Dugme kucuk tur="bos" ad="Hepsi" onPress={() => secimAl(k, (id) => setD((e) => e.includes(id) ? e : [...e, id]))} /></View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 18, paddingBottom: 12 }}>
              {[...secili, ...oylu.map((x) => x.t), ...ek].map((t) => { const o = oylar(g, t.id, s), sec = d.includes(t.id); return (
                <Bas key={t.id} etiket={t.ad} secili={sec} onPress={() => cevir(t.id)} style={[{ width: 158, backgroundColor: R.kart, borderRadius: 26, padding: 8, borderWidth: 3.5, borderColor: sec ? R.fistik : R.kart }, golge]}>
                  <Resim t={t} style={{ height: 112, borderRadius: 18 }}>
                    {sec && <View style={{ position: 'absolute', top: 6, right: 6, backgroundColor: R.fistikKoyu, borderRadius: 20, padding: 5 }}><Ikon ad="tik" renk={R.beyaz} boy={18} kalin={3} /></View>}
                    <View style={{ position: 'absolute', bottom: 6, left: 6, flexDirection: 'row' }}>{o.slice(0, 5).map((x) => <Avatar key={x.u.id} u={x.u} boy={32} cerceve={x.v! > 0 ? R.fistik : R.gul} />)}</View>
                  </Resim>
                  <View style={{ padding: 6 }}><T b boy={16} numberOfLines={2}>{t.ad}</T><T boy={13} renk={R.soluk}>{besin(t).kcal} kcal · {t.hz + t.ps} dk</T></View>
                </Bas>); })}
            </ScrollView>
          </View>);
      })}
      {eski && <Dugme tur="bos" ad="Bu günün menüsünü kaldır" ikon="sil" onPress={() => sor('Menü kaldırılsın mı?', `${gunYaz(g)} için seçtiğin yemekler ve alışveriş listesindeki malzemeleri silinir.`, 'Kaldır', () => { menuKaydet([[g, []]], kisi); geriGit(); })} />}
    </Ekran>
  );
}
