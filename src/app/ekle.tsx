import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { arsiv, besin, gramYaz, KATLAR, olcuYaz, sade, satirCoz, type Kat, type Tarif } from '../lib/arsiv';
import { ayarlar, kimlik, tarif, useDepo, yaz } from '../lib/depo';
import { fotoSec } from '../lib/foto';
import { R } from '../lib/tema';
import { Bas, bilgi, Dugme, Ekran, Giris, Hap, Kart, OzelFoto, Sayac, T, Yuvar } from '../ui/parca';

export default function Ekle() {
  const p = useLocalSearchParams<{ id?: string }>(), s = useDepo(), e = p.id ? tarif(p.id, s) : undefined;
  const [ad, setAd] = useState(e?.ad ?? ''), [kat, setKat] = useState<Kat>(e?.kat ?? 'ana'), [kisi, setKisi] = useState(e?.kisi ?? ayarlar(s).kisi), [sure, setSure] = useState(String((e?.hz ?? 0) + (e?.ps ?? 0) || '')), [ack, setAck] = useState(e?.ack ?? ''), [foto, setFoto] = useState(e?.foto), [m, setM] = useState<[string, number][]>(e?.m ?? []), [adim, setAdim] = useState(e?.adim.map((a) => a[0] + (a[1] ? ` (${a[1]} dk)` : '')).join('\n') ?? ''), [v, setV] = useState(e?.v ? `https://youtu.be/${e.v}` : ''), [q, setQ] = useState(''), [y, setY] = useState(''), [is, setIs] = useState(false);
  const bul = q.trim() ? Object.entries(arsiv.malzemeler).filter(([k, x]) => sade(x.ad).includes(sade(q.trim())) && !m.some((z) => z[0] === k)).slice(0, 8) : [];
  const t: Tarif = { id: '', ad, kat, kisi, hz: 0, ps: +sure || 0, et: [], ack, m, adim: [] }, b = besin(t);
  const sec = async (kam: boolean) => { setIs(true); try { const f = await fotoSec(kam); if (f) setFoto(f); } catch { bilgi('Fotoğraf yüklenemedi', 'İnternetini kontrol edip tekrar dener misin?'); } setIs(false); };
  const coz = () => { const olmayan: string[] = [], l = [...m]; for (const satir of y.split('\n').filter((x) => x.trim())) { const r = satirCoz(satir); if (!r) olmayan.push(satir.trim()); else { const n = l.findIndex((x) => x[0] === r[0]); if (n < 0) l.push(r); else l[n] = [r[0], l[n][1] + r[1]]; } } setM(l); setY(olmayan.join('\n')); if (olmayan.length) bilgi('Bazılarını tanıyamadık', `Kutuda kalanları aşağıdaki aramadan ekleyebilirsin:\n${olmayan.join('\n')}`); };
  const kaydet = () => {
    const id = p.id ?? 'k' + kimlik(), vid = v.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)?.[1];
    const a = adim.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => { const d = x.match(/(\d+)\s*(dk|dakika)/i); return [x.replace(/\s*\(\d+ dk\)$/, ''), d ? +d[1] : 0]; });
    yaz('recipe', id, { ad: ad.trim(), kat, kisi, hz: 0, ps: +sure || 0, et: [], ack: ack.trim(), m, adim: a, ...(foto && { foto }), ...(vid && { v: vid }) });
    router.replace(`/tarif/${id}`);
  };
  return (
    <Ekran geri baslik={p.id ? 'Tarifi düzenle' : 'Kendi tarifin'} sabit={<Dugme ad="Kaydet" ikon="tik" tur="yesil" kapali={!ad.trim() || !m.length} onPress={kaydet} />}>
      {foto ? <OzelFoto id={foto} style={{ height: 230, borderRadius: 30 }} /> : null}
      {is ? <ActivityIndicator color={R.seftali} size="large" /> : <View style={{ flexDirection: 'row', gap: 10 }}><Dugme style={{ flex: 1 }} kucuk tur="acik" ikon="foto" ad="Fotoğraf çek" onPress={() => sec(true)} /><Dugme style={{ flex: 1 }} kucuk tur="acik" ad="Galeriden seç" onPress={() => sec(false)} /></View>}
      <Giris value={ad} onChangeText={setAd} placeholder="Yemeğin adı" maxLength={60} /><Giris value={ack} onChangeText={setAck} placeholder="Kısaca anlat (istersen)" maxLength={120} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{KATLAR.map((k) => <Hap key={k.id} ad={`${k.e} ${k.ad}`} secili={kat === k.id} onPress={() => setKat(k.id)} />)}</View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><T b boy={19}>Kaç kişilik?</T><Sayac n={kisi} set={setKisi} ad="kişi" /></View>
      <Giris value={sure} onChangeText={(x) => setSure(x.replace(/\D/g, ''))} placeholder="Kaç dakikada hazır olur?" keyboardType="number-pad" maxLength={3} />
      <Kart style={{ gap: 12 }}>
        <T b boy={21}>Malzemeler</T>
        {m.map(([k, g], n) => <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ flex: 1 }}><T boy={17}>{arsiv.malzemeler[k]?.ad}</T><T boy={13} renk={R.soluk}>{olcuYaz(k, g) || gramYaz(k, g)}</T></View><Giris value={String(g || '')} onChangeText={(x) => setM(m.map((z, i) => i === n ? [k, +x.replace(/\D/g, '')] : z))} keyboardType="number-pad" maxLength={5} accessibilityLabel={`${arsiv.malzemeler[k]?.ad} gramı`} style={{ width: 92, textAlign: 'center', paddingHorizontal: 8 }} /><T renk={R.soluk}>g</T><Yuvar ikon="carpi" etiket="Çıkar" boy={44} zemin={R.gulAcik} renk={R.gul} onPress={() => setM(m.filter((_, i) => i !== n))} /></View>)}
        <Giris value={q} onChangeText={setQ} placeholder="Malzeme ara ve ekle" />
        {bul.map(([k, x]) => <Bas key={k} etiket={`${x.ad} ekle`} onPress={() => { setM([...m, [k, x.o[0]?.[1] ?? 100]]); setQ(''); }} style={{ paddingVertical: 11, borderTopWidth: 1, borderColor: R.cizgi }}><T k boy={17} renk={R.seftaliKoyu}>+ {x.ad}</T></Bas>)}
        <T boy={15} renk={R.soluk}>İnternetten bulduğun malzeme listesini de yapıştırabilirsin, gramlarını biz çıkarırız:</T>
        <Giris value={y} onChangeText={setY} placeholder={'2 su bardağı un\n1 adet yumurta\nYarım su bardağı süt'} multiline style={{ minHeight: 96, textAlignVertical: 'top' }} />{!!y.trim() && <Dugme kucuk ad="Listeyi çevir" onPress={coz} />}
        {m.length > 0 && <View style={{ backgroundColor: R.balAcik, borderRadius: 18, padding: 12 }}><T k orta>Kişi başı {b.kcal} kcal · {b.p} g protein · {b.y} g yağ · {b.k} g karbonhidrat</T></View>}
      </Kart>
      <T b boy={21}>Yapılışı</T><Giris value={adim} onChangeText={setAdim} placeholder={'Her adımı ayrı satıra yaz.\n“20 dk pişir” dersen sayaç kendiliğinden gelir.'} multiline style={{ minHeight: 170, textAlignVertical: 'top' }} />
      <Giris value={v} onChangeText={setV} placeholder="YouTube bağlantısı (istersen)" autoCapitalize="none" autoCorrect={false} />
    </Ekran>
  );
}
