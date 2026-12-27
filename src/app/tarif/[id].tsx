import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { arsiv, besin, gramYaz, katBul, olcuYaz } from '../../lib/arsiv';
import { benKim, gun, haberVer, kimlik, menu, puan, sefMi, tarif, useDepo, uye, yaz, yazHepsi } from '../../lib/depo';
import { HEP_VAR, sonYenen } from '../../lib/oner';
import { kisiler, pay, tabak, varsayilan } from '../../lib/kisiler';
import { urunResmi } from '../../lib/urun';
import { AdimResmi } from '../../ui/cizim';
import { Kimler } from '../../ui/kimler';
import { R } from '../../lib/tema';
import { Ikon } from '../../ui/ikon';
import { Avatar, Bas, bilgi, Bos, Dugme, Ekran, geriGit, Kart, Resim, Rozet, sor, T, Yildizlar, Yuvar } from '../../ui/parca';
import { Video } from '../../ui/video';

export default function TarifEkrani() {
  const p = useLocalSearchParams<{ id: string; kisi?: string; g?: string }>(), s = useDepo(), i = useSafeAreaInsets(), t = tarif(p.id, s);
  const [{ kisi, kim }, setKim] = useState<{ kisi: number; kim?: string[] }>(() => { const m = menu(p.g ?? gun(), s); return Number(p.kisi) ? { kisi: Number(p.kisi) } : m && t && m.d.includes(t.id) ? { kisi: m.kisi, kim: m.kim } : varsayilan(s); });
  if (!t) return <Ekran geri baslik="Tarif"><Bos e="🍽️" ad="Bu tarif artık yok" /></Ekran>;
  const b = besin(t), porsiyonlar = pay(kisi, kim, s), kat = porsiyonlar / t.kisi, tabaklar = sefMi(s) && kim ? kisiler(s).filter((k) => kim.includes(k.id)) : [], pu = puan(t.id, s), son = sonYenen(t.id, gun(), s), oyKey = `${gun()}|${t.id}|${s.oturum!.me}`, oy = s.k.vote[oyKey]?.data.v > 0, g = gun();
  const notlar = Object.entries(s.k.rating).filter(([k, x]) => k.split('|')[1] === t.id && x.data.n);
  const listeye = () => { const e = t.m.filter(([k]) => !HEP_VAR.has(k) && !s.k.pantry[k]); yazHepsi(e.map(([k, gr]) => ['shop', `ek-${t.id}|${k}`, { kod: k, g: Math.round(gr * kat), ok: 0 }])); bilgi(e.length ? 'Listeye eklendi' : 'Her şey evde var', e.length ? `${e.length} malzeme alışveriş listesinde.` : ''); };
  const paylas = () => { yaz('msg', kimlik(), { text: '', tarif: t.id, at: Date.now() }); haberVer(benKim(s)?.name ?? '', `Bir yemek önerdi: ${t.ad}`, '/sohbet'); router.push('/sohbet'); };
  return (
    <View style={{ flex: 1, backgroundColor: R.zemin }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: i.bottom + 120 }}>
        <Resim t={t} style={{ height: 340, borderBottomLeftRadius: 40, borderBottomRightRadius: 40 }} />
        <View style={{ padding: 18, gap: 18 }}>
          <View style={{ gap: 6 }}><T boy={15} renk={R.soluk}>{katBul(t.kat).e} {katBul(t.kat).ad}{t.benim ? ` · ${uye(t.benim, s)?.name ?? ''} ekledi` : ''}</T><T b boy={33} accessibilityRole="header">{t.ad}</T>{!!t.ack && <T boy={17} renk={R.soluk}>{t.ack}</T>}
            {pu && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Yildizlar n={pu.ort} boy={20} /><T k boy={15}>{pu.ort.toFixed(1).replace('.', ',')} ({pu.n} puan)</T></View>}
            {son < 999 && <Rozet ad={`${son} gün önce yedik`} />}</View>
          <View style={{ flexDirection: 'row', gap: 10 }}><Dugme style={{ flex: 1, paddingHorizontal: 10 }} kucuk tur="yesil" ikon="sohbet" ad="Aileye gönder" onPress={paylas} /><Dugme style={{ flex: 1, paddingHorizontal: 10 }} kucuk tur="acik" ikon="kalp" ad={oy ? 'İstiyorum ✓' : 'Bugün isterim'} onPress={() => yaz('vote', oyKey, oy ? null : { v: 1 })} /></View>
          <View style={{ flexDirection: 'row', gap: 10 }}>{([['saat', `${t.hz + t.ps} dk`, t.ps ? `${t.ps} dk pişer` : 'Pişmez'], ['alev', `${b.kcal} kcal`, 'kişi başı'], ['kap', `${b.gram} g`, 'bir porsiyon']] as const).map(([ik, a, c]) => <View key={ik} style={{ flex: 1, backgroundColor: R.kart, borderRadius: 24, padding: 12, alignItems: 'center' }}><Ikon ad={ik} renk={R.seftali} /><T b boy={18}>{a}</T><T boy={13} renk={R.soluk} orta>{c}</T></View>)}</View>
          <Kart style={{ gap: 10 }}>
            <T b boy={20}>Bir porsiyonda</T>
            {([['Protein', b.p, 50, R.gul], ['Karbonhidrat', b.k, 260, R.bal], ['Yağ', b.y, 70, R.seftali], ['Lif', b.l, 25, R.fistik]] as const).map(([ad, x, gunluk, renk]) => <View key={ad} style={{ gap: 4 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T boy={15}>{ad}</T><T k boy={15}>{x} g</T></View><View style={{ height: 10, borderRadius: 5, backgroundColor: R.cizgi }}><View style={{ height: 10, borderRadius: 5, backgroundColor: renk, width: `${Math.min(100, (x / gunluk) * 100)}%` }} /></View></View>)}
            <T boy={13} renk={R.soluk}>Çubuklar bir günlük ortalama ihtiyaca göredir. Değerler malzeme gramlarından yaklaşık hesaplanır.</T>
          </Kart>
          {t.v && <View style={{ gap: 8 }}><T b boy={22}>Videosunu izle</T><Video id={t.v} />{t.vk && <T boy={13} renk={R.soluk}>Video ve fotoğraf: {t.vk} (YouTube)</T>}</View>}
          <Kimler kisi={kisi} kim={kim} set={(k, l) => setKim({ kisi: k, kim: l })} baslik="Kimler yiyecek?" />
          <Kart style={{ gap: 4 }}>
            <T b boy={22}>Malzemeler</T>
            {t.m.map(([k, gr], n) => { const m = arsiv.malzemeler[k]; if (!m) return null; const o = olcuYaz(k, gr * kat); return (
              <View key={k + n} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderTopWidth: n ? 1 : 0, borderColor: R.cizgi }}>
                <Image source={urunResmi(k, m.r)} style={{ width: 38, height: 38 }} contentFit="contain" /><T boy={17} style={{ flex: 1 }}>{m.ad}</T><View style={{ alignItems: 'flex-end' }}><T k boy={17}>{o || gramYaz(k, gr * kat)}</T>{!!o && <T boy={13} renk={R.soluk}>{gramYaz(k, gr * kat)}</T>}</View>
              </View>); })}
            <Dugme kucuk tur="acik" ikon="sepet" ad="Eksikleri listeye ekle" onPress={listeye} style={{ marginTop: 10 }} />
          </Kart>
          {tabaklar.length > 0 && <Kart style={{ gap: 8, backgroundColor: R.fistikAcik }}><T b boy={20}>Kimin tabağına ne kadar?</T>{tabaklar.map((k) => <View key={k.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T boy={17}>{k.ad}</T><T k boy={17}>{tabak(t, k)} g</T></View>)}</Kart>}
          <View style={{ gap: 20 }}><T b boy={22}>Yapılışı</T>
            {t.v && <View style={{ gap: 6 }}><View style={{ flexDirection: 'row', gap: 6 }}>{[1, 2, 3].map((n) => <Image key={n} source={{ uri: `https://i.ytimg.com/vi/${t.v}/mq${n}.jpg` }} style={{ flex: 1, aspectRatio: 1.25, borderRadius: 16, backgroundColor: R.cizgi }} contentFit="cover" cachePolicy="disk" accessibilityLabel="Videodan bir kare" />)}</View><T boy={13} renk={R.soluk}>Videodan kareler</T></View>}{t.adim.map(([a, dk], n) => <View key={n} style={{ flexDirection: 'row', gap: 14 }}><View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: R.seftaliAcik, alignItems: 'center', justifyContent: 'center' }}><T b boy={18} renk={R.seftaliKoyu}>{n + 1}</T></View><View style={{ flex: 1, gap: 10 }}><AdimResmi metin={a} /><T boy={18}>{a}</T>{dk > 0 && <T k boy={14} renk={R.fistikKoyu}>{dk} dakika</T>}</View></View>)}</View>
          {notlar.length > 0 && <Kart style={{ gap: 12 }}><T b boy={20}>Bizimkiler ne dedi?</T>{notlar.map(([k, x]) => <View key={k} style={{ flexDirection: 'row', gap: 10 }}><Avatar u={uye(x.by, s)} boy={36} /><View style={{ flex: 1 }}><Yildizlar n={x.data.s} boy={14} /><T>{x.data.n}</T></View></View>)}</Kart>}
          {sefMi(s) && <Dugme kucuk tur="acik" ikon="takvim" ad="Bugünün menüsüne koy" onPress={() => { const m = s.k.menu[g]?.data; const { menuKaydet } = require('../../lib/oner'); menuKaydet([[g, [...new Set([...(m?.d ?? []), t.id])]]], m?.kisi ?? kisi, m ? m.kim : kim); router.push('/'); }} />}
          {t.benim && (t.benim === s.oturum!.me || sefMi(s)) && <View style={{ flexDirection: 'row', justifyContent: 'center' }}><Dugme kucuk tur="bos" ikon="kalem" ad="Düzenle" onPress={() => router.push(`/ekle?id=${t.id}`)} /><Dugme kucuk tur="bos" ikon="sil" ad="Sil" onPress={() => sor('Tarif silinsin mi?', t.ad, 'Sil', () => { geriGit(); yaz('recipe', t.id, null); })} /></View>}
        </View>
      </ScrollView>
      <View style={{ position: 'absolute', top: i.top + 10, left: 18 }}><Yuvar ikon="geri" etiket="Geri" onPress={geriGit} /></View>
      <View style={{ position: 'absolute', left: 18, right: 18, bottom: i.bottom + 14 }}><Dugme ad="Pişirmeye başla" ikon="alev" onPress={() => router.push(`/pisir/${t.id}?kisi=${porsiyonlar}`)} /></View>
    </View>
  );
}
