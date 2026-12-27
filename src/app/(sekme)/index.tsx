import { router } from 'expo-router';
import { View } from 'react-native';
import { katBul } from '../../lib/arsiv';
import { ayarlar, benKim, gun, menu, puan, sefMi, tarif, tarih, useDepo, uyeler, yaz } from '../../lib/depo';
import { eksikler, oylar, skor } from '../../lib/oner';
import { tarifler } from '../../lib/depo';
import { R } from '../../lib/tema';
import { Avatar, Bas, Dugme, Ekran, Kart, Resim, Rozet, T, TarifSatir, Yildizlar } from '../../ui/parca';
import { RamazanKarti } from '../../ui/ramazan';
import { MenuKolaj, MenuListe } from '../../ui/menukart';

function PuanKarti() {
  const s = useDepo(), saat = new Date().getHours(), gunler = [saat >= 18 ? gun() : '', gun(-1), gun(-2)].filter(Boolean);
  for (const g of gunler) for (const id of menu(g, s)?.d ?? []) {
    const t = tarif(id, s), key = `${g}|${id}|${s.oturum!.me}`; if (!t || s.k.rating[key]) continue;
    return (
      <Kart style={{ flexDirection: 'row', gap: 14, alignItems: 'center', backgroundColor: R.balAcik }}>
        <Resim kucuk t={t} style={{ width: 76, height: 76, borderRadius: 20 }} />
        <View style={{ flex: 1, gap: 6 }}><T b boy={18}>{t.ad} nasıldı?</T><Yildizlar n={0} boy={30} sec={(n) => yaz('rating', key, { s: n })} /></View>
      </Kart>);
  }
  return null;
}
export default function Bugun() {
  const s = useDepo(), g = gun(), m = menu(g, s), ben = benKim(s), sef = sefMi(s), { sira } = ayarlar(s), hepsi = uyeler(s), saat = new Date().getHours();
  const oyVeren = hepsi.filter((u) => Object.keys(s.k.vote).some((k) => k.startsWith(g + '|') && k.endsWith(u.id)));
  const verdim = oyVeren.some((u) => u.id === ben?.id), sefKim = hepsi.find((u) => u.chef);
  const gozde = tarifler(s).filter((t) => t.kat === 'ana' && !(m?.d ?? []).includes(t.id)).map((t) => [t, skor(t, g, s, 'ev')] as const).sort((a, b) => b[1] - a[1]).slice(0, 4).map((x) => x[0]);
  const kolay = Object.keys(s.k.pantry).length > 3 ? tarifler(s).filter((t) => t.m.length > 3 && eksikler(t, s).length === 0).length : 0;
  return (
    <Ekran>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}><T boy={15} renk={R.soluk}>{tarih(g).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}</T><T b boy={28}>{saat < 11 ? 'Günaydın' : saat < 18 ? 'Merhaba' : 'İyi akşamlar'}, {ben?.name ?? ''}</T></View>
        <Bas etiket="Ayarlar" onPress={() => router.push('/ayarlar')}><Avatar u={ben} boy={54} cerceve={R.kart} /></Bas>
      </View>
      {s.cevrimdisi && <Rozet ad="İnternet yok, bağlanınca eşitlenecek" />}
      {s.ramazan.acik && <RamazanKarti />}
      {m ? (
        <Kart style={{ gap: 14 }}>
          <T b boy={24}>{s.ramazan.acik ? 'İftar sofrası' : saat < 21 ? 'Bugün sofrada' : 'Bugün ne yedik'}</T><MenuKolaj d={m.d} /><MenuListe m={m} g={g} />
          {sef && <Dugme kucuk tur="acik" ad="Menüyü değiştir" ikon="kalem" onPress={() => router.push(`/karar?g=${g}`)} />}
        </Kart>
      ) : (
        <Kart style={{ gap: 14, backgroundColor: R.seftaliAcik }}>
          <T b boy={30}>{s.ramazan.acik ? 'İftarda ne yiyoruz?' : 'Bugün ne yiyoruz?'}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{sira.map((k) => <Rozet key={k} ad={`${katBul(k).e} ${katBul(k).ad}`} zemin={R.kart} />)}</View>
          <Dugme ad={verdim ? 'Kaydırmaya devam et' : 'Kaydırmaya başla'} ikon="kalp" onPress={() => router.push(`/oyla?g=${g}`)} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flexDirection: 'row' }}>{hepsi.slice(0, 6).map((u, i) => <View key={u.id} style={{ marginLeft: i ? -10 : 0, opacity: oyVeren.includes(u) ? 1 : 0.35 }}><Avatar u={u} boy={38} cerceve={R.seftaliAcik} /></View>)}</View>
            <T boy={15} style={{ flex: 1 }}>{oyVeren.length ? `${oyVeren.map((u) => u.name).join(', ')} oyunu verdi` : 'Henüz kimse oy vermedi'}</T>
          </View>
          {sef ? <Dugme ad="Menüye karar ver" ikon="sef" tur="yesil" onPress={() => router.push(`/karar?g=${g}`)} /> : <T boy={15} renk={R.seftaliKoyu}>Son söz şefimizde: {sefKim?.name ?? ''} 👩‍🍳</T>}
        </Kart>
      )}
      <PuanKarti />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {([['🧺', 'Evde ne var?', kolay ? `${kolay} yemek hemen olur` : 'Malzemene göre öneri', '/evde', R.fistikAcik], ['🗓️', 'Haftayı planla', '7 günlük menü', '/hafta', R.balAcik]] as const).map(([e, a, b, u, z]) =>
          <Bas key={u} etiket={a} onPress={() => router.push(u)} style={{ flex: 1, backgroundColor: z, borderRadius: 26, padding: 16, gap: 2 }}><T boy={34}>{e}</T><T b boy={19}>{a}</T><T boy={14} renk={R.soluk}>{b}</T></Bas>)}
      </View>
      <T b boy={22}>Bugüne yakışanlar</T>
      {gozde.map((t) => { const o = oylar(g, t.id, s).filter((x) => x.v! > 0); return <TarifSatir key={t.id} t={t} sag={o.length ? <View style={{ flexDirection: 'row' }}>{o.map((x) => <Avatar key={x.u.id} u={x.u} boy={28} />)}</View> : undefined} />; })}
    </Ekran>
  );
}
