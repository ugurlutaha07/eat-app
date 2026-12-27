import { useState } from 'react';
import { View } from 'react-native';
import { kimlik, sefMi, useDepo } from '../lib/depo';
import { ihtiyac, kisiler, kisiYaz, oran, porsiyon, type Kisi } from '../lib/kisiler';
import { R } from '../lib/tema';
import { bilgi, Bos, Dugme, Ekran, Giris, Hap, Kart, sor, T, Yuvar } from '../ui/parca';

const BOS = { ad: '', boy: '', kilo: '', yas: '', cins: 'k' as 'k' | 'e' };
export default function Kisiler() {
  const s = useDepo(), l = kisiler(s), [f, setF] = useState<(typeof BOS & { id?: string }) | null>(l.length ? null : BOS);
  if (!sefMi(s)) return <Ekran geri baslik="Evdeki kişiler"><Bos e="👩‍🍳" ad="Kişileri şefimiz ekliyor" /></Ekran>;
  const kaydet = () => {
    if (!f) return; const k: Kisi = { id: f.id ?? kimlik(), ad: f.ad.trim(), boy: +f.boy, kilo: +f.kilo.replace(',', '.'), yas: +f.yas, cins: f.cins };
    if (!(k.boy >= 50 && k.boy <= 230)) return bilgi('Boyu kontrol eder misin?', 'Santimetre olarak yaz, örneğin 168.');
    if (!(k.kilo >= 4 && k.kilo <= 250)) return bilgi('Kiloyu kontrol eder misin?', 'Örneğin 64.');
    if (!(k.yas >= 1 && k.yas <= 110)) return bilgi('Yaşı kontrol eder misin?', 'Örneğin 35.');
    kisiYaz(f.id ? l.map((x) => (x.id === k.id ? k : x)) : [...l, k]); setF(null);
  };
  const alan = (ad: string, birim: string, a: 'boy' | 'kilo' | 'yas') => <View style={{ flex: 1, gap: 4 }}><T k boy={15}>{ad}</T><Giris value={f![a]} onChangeText={(x) => setF({ ...f!, [a]: x.replace(/[^\d.,]/g, '') })} placeholder={birim} keyboardType={a === 'kilo' ? 'decimal-pad' : 'number-pad'} maxLength={5} accessibilityLabel={ad} style={{ textAlign: 'center', paddingHorizontal: 6 }} /></View>;
  return (
    <Ekran geri baslik="Evdeki kişiler" alt="Kime ne kadar yemek gerektiğini boy ve kilodan hesaplarız.">
      {l.map((k) => (
        <Kart key={k.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}><T b boy={21}>{k.ad}</T><T boy={14} renk={R.soluk}>{k.boy} cm · {String(k.kilo).replace('.', ',')} kg · {k.yas} yaş</T><T k boy={15} renk={R.fistikKoyu}>Günde yaklaşık {ihtiyac(k)} kcal, öğünde {porsiyon(oran(k))} porsiyon</T></View>
          <Yuvar ikon="kalem" etiket={`${k.ad} bilgilerini düzenle`} boy={44} zemin={R.seftaliAcik} renk={R.seftaliKoyu} onPress={() => setF({ id: k.id, ad: k.ad, boy: String(k.boy), kilo: String(k.kilo).replace('.', ','), yas: String(k.yas), cins: k.cins })} />
          <Yuvar ikon="sil" etiket={`${k.ad} sil`} boy={44} zemin={R.gulAcik} renk={R.gul} onPress={() => sor(`${k.ad} listeden çıksın mı?`, 'İstersen sonra yeniden eklersin.', 'Çıkar', () => kisiYaz(l.filter((x) => x.id !== k.id)))} />
        </Kart>))}
      {f ? (
        <Kart style={{ gap: 14 }}>
          <T b boy={21}>{f.id ? 'Bilgileri düzenle' : 'Kişi ekle'}</T>
          <Giris value={f.ad} onChangeText={(ad) => setF({ ...f, ad })} placeholder="Adı" maxLength={24} />
          <View style={{ flexDirection: 'row', gap: 10 }}>{alan('Boy', 'cm', 'boy')}{alan('Kilo', 'kg', 'kilo')}{alan('Yaş', 'yaş', 'yas')}</View>
          <View style={{ flexDirection: 'row', gap: 8 }}><Hap ad="Kadın" secili={f.cins === 'k'} onPress={() => setF({ ...f, cins: 'k' })} /><Hap ad="Erkek" secili={f.cins === 'e'} onPress={() => setF({ ...f, cins: 'e' })} /></View>
          <Dugme tur="yesil" ikon="tik" ad="Kaydet" kapali={!f.ad.trim() || !f.boy || !f.kilo || !f.yas} onPress={kaydet} />
          {l.length > 0 && <Dugme kucuk tur="bos" ad="Vazgeç" onPress={() => setF(null)} />}
        </Kart>
      ) : <Dugme ikon="arti" ad="Kişi ekle" onPress={() => setF(BOS)} />}
      <T boy={14} renk={R.soluk}>Boy ve kilo yalnızca şefin ekranında görünür, diğerleri sadece isimleri görür. Hesap ortalama bir güne göre yaklaşıktır.</T>
    </Ekran>
  );
}
