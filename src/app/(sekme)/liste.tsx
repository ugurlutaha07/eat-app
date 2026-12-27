import { Image } from 'expo-image';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { arsiv, gramYaz, olcuYaz, REYON, sade } from '../../lib/arsiv';
import { kimlik, useDepo, uye, uyeler, yaz, yazHepsi, type Tur } from '../../lib/depo';
import { alisveris, type AlKalem } from '../../lib/oner';
import { R } from '../../lib/tema';
import { URUNLER, urunResmi, type Urun } from '../../lib/urun';
import { Ikon } from '../../ui/ikon';
import { Avatar, Bas, Bos, Dugme, Ekran, Giris, Hap, Kart, sor, T, Yuvar } from '../../ui/parca';

type K = [Tur, string, any];
export default function Liste() {
  const s = useDepo(), l = alisveris(s), [y, setY] = useState(''), [sec, setSec] = useState(false), [r, setR] = useState('');
  const al = l.filter((x) => !x.ok), bitti = l.filter((x) => x.ok), q = sade(y.trim());
  // Alınan malzeme "evde var" sayılır; işaret kaldırılırsa oradan da çıkar.
  const cevir = (x: AlKalem) => yazHepsi([...x.anah.map((k) => ['shop', k, { ...s.k.shop[k].data, ok: x.ok ? 0 : 1 }] as K), ...(x.kod ? [['pantry', x.kod, x.ok ? null : { v: 1 }] as K] : [])]);
  const cikar = (x: AlKalem) => yazHepsi(x.anah.map((k) => ['shop', k, null] as K));
  const listede = (u: Urun) => al.find((x) => (u.kod ? x.kod === u.kod : x.uid === u.id));
  const urun = (u: Urun) => { const v = listede(u); if (v) cikar(v); else yaz('shop', `u|${u.id}`, u.kod ? { kod: u.kod, g: 0, ok: 0 } : { ad: u.ad, uid: u.id, r: u.r, ok: 0 }); };
  const ekle = () => {
    if (!q) return;
    const u = URUNLER.find((x) => sade(x.ad) === q), m = Object.entries(arsiv.malzemeler).find(([, x]) => sade(x.ad) === q);
    if (u) { if (!listede(u)) urun(u); } else if (m) yaz('shop', `k|${m[0]}`, { kod: m[0], g: 0, ok: 0 }); else yaz('shop', 'x' + kimlik(), { ad: y.trim(), ok: 0 });
    setY('');
  };
  const satir = (x: AlKalem, n: number) => { const m = x.kod && x.g > 0 ? olcuYaz(x.kod, x.g) : '', kim = x.elle ? uye(x.by, s) : undefined; return (
    <Bas key={x.id} rol="checkbox" secili={x.ok} etiket={x.ad} onPress={() => cevir(x)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66, paddingVertical: 7, borderTopWidth: n ? 1 : 0, borderColor: R.cizgi }}>
      <View style={{ width: 30, height: 30, borderRadius: 11, borderWidth: 2.5, borderColor: x.ok ? R.fistikKoyu : R.soluk, backgroundColor: x.ok ? R.fistikKoyu : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{x.ok && <Ikon ad="tik" boy={19} renk={R.beyaz} kalin={3} />}</View>
      <Image source={urunResmi(x.kod, x.r, x.uid)} style={{ width: 46, height: 46, opacity: x.ok ? 0.45 : 1 }} contentFit="contain" />
      <View style={{ flex: 1 }}><T k boy={18} style={{ textDecorationLine: x.ok ? 'line-through' : 'none' }} renk={x.ok ? R.soluk : R.yazi}>{x.ad}</T>{x.kod && x.g > 0 && <T boy={14} renk={R.soluk}>{[m, gramYaz(x.kod, x.g)].filter(Boolean).join(' · ')}</T>}</View>
      {kim && uyeler(s).length > 1 && <Avatar u={kim} boy={28} />}
    </Bas>); };
  const goster = URUNLER.filter((u) => (q ? sade(u.ad).includes(q) : !r || u.r === r));
  const tam = !!q && goster.some((u) => sade(u.ad) === q);
  return (
    <Ekran baslik="Alışveriş listesi" alt={al.length ? `${al.length} şey alınacak, ailece ortak liste` : 'Ailece ortak liste'}>
      <View style={{ flexDirection: 'row', backgroundColor: R.kart, borderRadius: 99, padding: 5, gap: 5 }}>
        {([['Alınacaklar', false], ['Ürün ekle', true]] as const).map(([ad, v]) => <Bas key={ad} rol="tab" secili={sec === v} etiket={ad} onPress={() => { setSec(v); setY(''); }} style={{ flex: 1, minHeight: 46, borderRadius: 99, alignItems: 'center', justifyContent: 'center', backgroundColor: sec === v ? R.seftaliKoyu : 'transparent' }}><T b boy={17} renk={sec === v ? R.beyaz : R.soluk}>{ad}</T></Bas>)}
      </View>
      {sec ? <>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}><Giris value={y} onChangeText={setY} onSubmitEditing={ekle} placeholder="Ara ya da kendin yaz" returnKeyType="done" style={{ flex: 1 }} maxLength={60} autoCorrect={false} />{!!q && !tam && <Yuvar ikon="arti" etiket="Yazdığını ekle" boy={54} zemin={R.seftaliKoyu} renk={R.beyaz} onPress={ekle} />}</View>
        {!q && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}><Hap ad="Hepsi" secili={!r} onPress={() => setR('')} />{Object.entries(REYON).filter(([k]) => URUNLER.some((u) => u.r === k)).map(([k, ad]) => <Hap key={k} ad={ad} secili={r === k} onPress={() => setR(r === k ? '' : k)} />)}</ScrollView>}
        {!goster.length && <Dugme tur="acik" ikon="arti" ad={`“${y.trim()}” ekle`} onPress={ekle} />}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, rowGap: 10 }}>{goster.map((u) => { const v = !!listede(u); return (
          <View key={u.id} style={{ width: '33.333%', paddingHorizontal: 5 }}><Bas rol="checkbox" secili={v} etiket={u.ad} onPress={() => urun(u)} style={{ backgroundColor: v ? R.fistikAcik : R.kart, borderRadius: 24, borderWidth: 2.5, borderColor: v ? R.fistik : 'transparent', paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center', gap: 6, minHeight: 128 }}>
            <Image source={urunResmi(u.kod, u.r, u.id)} style={{ width: 64, height: 64 }} contentFit="contain" />
            <View style={{ flex: 1, justifyContent: 'center' }}><T k boy={14} orta numberOfLines={2} style={{ lineHeight: 17 }}>{u.ad}</T></View>
            {v && <View style={{ position: 'absolute', top: 7, right: 7, width: 26, height: 26, borderRadius: 13, backgroundColor: R.fistikKoyu, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="tik" boy={16} renk={R.beyaz} kalin={3} /></View>}
          </Bas></View>); })}</View>
      </> : <>
        {!l.length && <Bos e="🧺" ad="Listen boş" alt="Menü onaylanınca evde olmayan malzemeler kendiliğinden buraya gelir. Dilersen sen de ekle." />}
        {!al.length && <Dugme tur="acik" ikon="arti" ad="Ürün ekle" onPress={() => setSec(true)} />}
        {Object.entries(REYON).map(([k, ad]) => { const x = al.filter((z) => z.r === k); return x.length ? <Kart key={k} style={{ paddingVertical: 12 }}><T b boy={19}>{ad}</T>{x.map(satir)}</Kart> : null; })}
        {bitti.length > 0 && <><Kart style={{ paddingVertical: 12, backgroundColor: R.fistikAcik }}><T b boy={19}>Sepette ({bitti.length})</T>{bitti.map(satir)}</Kart><Dugme kucuk tur="bos" ikon="sil" ad="Alınanları listeden kaldır" onPress={() => sor('Alınanlar kaldırılsın mı?', `${bitti.length} ürün listeden silinir, evdekiler arasında kalır.`, 'Kaldır', () => yazHepsi(bitti.flatMap((x) => x.anah.map((k) => ['shop', k, null] as K))))} /></>}
      </>}
    </Ekran>
  );
}
