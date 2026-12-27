import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { davetKodu, SUNUCU, sunucuKur } from '../lib/ayar';
import { bildirimAc } from '../lib/bildirim';
import { oturumAc, rpc } from '../lib/depo';
import { R } from '../lib/tema';
import { bilgi, Dugme, Ekran, Giris, Kart, T } from './parca';

const web = Platform.OS === 'web' && typeof window !== 'undefined' ? (window as any) : null;
const kurulu = () => !!web && (web.matchMedia('(display-mode: standalone)').matches || web.navigator.standalone === true);
const Marka = () => (
  <View style={{ alignItems: 'center', gap: 6, paddingTop: 28 }}>
    <Image source={require('../../assets/icon.png')} style={{ width: 148, height: 148, borderRadius: 38 }} />
    <T b boy={42} orta style={{ marginTop: 14 }}>Eat App</T>
    <T boy={18} orta renk={R.soluk}>“Bugün ne yiyoruz?” derdine{'\n'}ailece son.</T>
  </View>
);
function SunucuBagla({ bitti }: { bitti: () => void }) {
  const [a, setA] = useState(''), [k, setK] = useState('');
  return (
    <Ekran>
      <Marka />
      <Kart style={{ gap: 12, marginTop: 14 }}>
        <T b boy={22}>Önce sofranı kuralım</T>
        <T renk={R.soluk}>Aileden birinden davet bağlantısı aldıysan onu açman yeterli. Kendi sofranı kuruyorsan ücretsiz bir Supabase projesi aç, bilgilerini buraya yaz.</T>
        <Giris value={a} onChangeText={setA} placeholder="Proje adresi (https://...)" autoCapitalize="none" autoCorrect={false} keyboardType="url" />
        <Giris value={k} onChangeText={setK} placeholder="Publishable anahtar" autoCapitalize="none" autoCorrect={false} />
        <Dugme ad="Bağla" kapali={!a.trim() || !k.trim()} onPress={() => (sunucuKur(a, k) ? bitti() : bilgi('Bilgileri kontrol eder misin?', 'Adres https:// ile başlamalı, anahtar da "publishable" olan olmalı.'))} />
        <T boy={14} renk={R.soluk}>Adım adım anlatımı github.com/ugurlutaha07/eat-app sayfasında bulursun.</T>
      </Kart>
    </Ekran>
  );
}
function AnaEkranaEkle({ gec }: { gec: () => void }) {
  const ios = /iPhone|iPad|Macintosh/.test(web?.navigator.userAgent ?? '');
  const adimlar = ios ? ['Safari’de alttaki Paylaş düğmesine dokun. Görmüyorsan önce üç noktaya bas.', '“Ana Ekrana Ekle”yi seç, sonra “Ekle”ye bas.', 'Ana ekrandaki Eat App simgesinden aç.'] : ['Sağ üstteki üç noktaya dokun.', '“Yükle ve kısayol oluştur”a ya da “Ana ekrana ekle”ye bas, sonra “Yükle”yi seç.', 'Ana ekrandaki Eat App simgesinden aç.'];
  return (
    <Ekran>
      <Marka />
      <Kart style={{ gap: 14, marginTop: 14 }}>
        <T b boy={22}>Telefonuna ekle</T>
        {adimlar.map((x, n) => <View key={x} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: R.seftaliAcik, alignItems: 'center', justifyContent: 'center' }}><T b boy={18} renk={R.seftaliKoyu}>{n + 1}</T></View><T boy={17} style={{ flex: 1 }}>{x}</T></View>)}
      </Kart>
      <Dugme kucuk tur="bos" ad="Eklemeden devam et" onPress={gec} />
    </Ekran>
  );
}
export function Karsilama() {
  const [, yenile] = useState(0), [gecti, setGecti] = useState(false);
  const davetli = !!web?.__davet;
  // Yönlendirici adresin # kısmını silerse geri koyar; ana ekrana eklenen simge bu adresi saklar.
  useEffect(() => { if (!davetli) return; const z = setInterval(() => { const h = '#aile=' + web.__davet; if (web.location.hash !== h) web.history.replaceState(web.history.state, '', web.location.pathname + h); }, 500); return () => clearInterval(z); }, [davetli]);
  if (!SUNUCU) return <SunucuBagla bitti={() => yenile((x) => x + 1)} />;
  if (davetli && !kurulu() && !gecti && /iPhone|iPad|Android/.test(web.navigator.userAgent)) return <AnaEkranaEkle gec={() => setGecti(true)} />;
  return <GirisKapisi />;
}
function GirisKapisi() {
  const [mod, setMod] = useState<'' | 'kur' | 'katil'>(davetKodu ? 'katil' : ''), [ad, setAd] = useState(''), [sofra, setSofra] = useState(''), [kod, setKod] = useState(davetKodu), [is, setIs] = useState(false);
  const git = async () => {
    setIs(true);
    try {
      const r = mod === 'kur' ? await rpc('home_create', { p_home: sofra, p_name: ad }) : await rpc('home_join', { p_code: kod, p_name: ad });
      if (r.error) bilgi(r.error === 'dolu' ? 'Bu sofra dolu' : 'Bu kodu bulamadık', r.error === 'dolu' ? 'Bir sofraya en fazla 20 kişi katılabilir.' : 'Harfleri bir daha kontrol eder misin?');
      else { await oturumAc(r); bildirimAc().catch(() => {}); return; }
    } catch (e: any) { bilgi('Bağlanamadık', e?.message === 'cok_deneme' ? 'Biraz ara verip tekrar dene.' : 'İnternetini kontrol edip tekrar dener misin?'); }
    setIs(false);
  };
  return (
    <Ekran>
      <Marka />
      {!mod ? (
        <View style={{ gap: 12, marginTop: 26 }}>
          <Dugme ad="Oturum başlat" ikon="ev" onPress={() => setMod('kur')} />
          <Dugme ad="Oturuma katıl" ikon="kisi" tur="yesil" onPress={() => setMod('katil')} />
          <T orta boy={15} renk={R.soluk} style={{ marginTop: 6 }}>Bir kişi başlatır, ailesine kodu verir.{'\n'}Diğerleri o kodla katılır.</T>
        </View>
      ) : (
        <View style={{ gap: 12, marginTop: 20 }}>
          {mod === 'katil' && <Giris value={kod} onChangeText={(x) => setKod(x.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))} placeholder="Sofra kodu" autoCapitalize="characters" autoCorrect={false} autoFocus style={{ fontSize: 28, textAlign: 'center', letterSpacing: 6, fontFamily: 'EatBaloo' }} />}
          <Giris value={ad} onChangeText={setAd} placeholder="Adın ne?" maxLength={30} autoFocus={mod === 'kur'} autoComplete="given-name" />
          {mod === 'kur' && <Giris value={sofra} onChangeText={setSofra} placeholder="Sofranın adı (ör. Bizim Sofra)" maxLength={40} />}
          {is ? <ActivityIndicator size="large" color={R.seftali} /> : <Dugme ad={mod === 'kur' ? 'Sofrayı kur' : 'Sofraya otur'} kapali={!ad.trim() || (mod === 'katil' && kod.length < 6)} onPress={git} />}
          <Dugme ad="Geri" tur="bos" onPress={() => setMod('')} />
        </View>
      )}
    </Ekran>
  );
}
