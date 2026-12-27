import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Platform, Share, Switch, View } from 'react-native';
import { arsiv, KATLAR, sade } from '../lib/arsiv';
import { davetBaglantisi } from '../lib/ayar';
import { bildirimAc, bildirimKapat, hatirlat } from '../lib/bildirim';
import { ayarlar, ayril, ben, benKim, sefMi, useDepo, uyeler, yaz } from '../lib/depo';
import { fotoSec, useFoto } from '../lib/foto';
import { ithafOzel } from '../lib/ithaf';
import { kisiler } from '../lib/kisiler';
import { R } from '../lib/tema';
import { RamazanAyari } from '../ui/ramazan';
import { Ikon } from '../ui/ikon';
import { Avatar, Bas, bilgi, Dugme, Ekran, Giris, Hap, Kart, Rozet, Sayac, sor, T } from '../ui/parca';

const olmadi = () => bilgi('Olmadı', 'İnternetini kontrol edip tekrar dener misin?');
export default function Ayarlar() {
  const s = useDepo(), aileFoto = useFoto(ithafOzel ? null : s.k.set.ithaf?.data.foto), ithaf = ithafOzel?.foto ?? (aileFoto ? { uri: aileFoto } : null), ithafYazi = ithafOzel?.yazi ?? s.k.set.ithaf?.data.yazi, u = benKim(s), sef = sefMi(s), a = ayarlar(s), o = s.oturum;
  const [ad, setAd] = useState(u?.name ?? ''), [sofra, setSofra] = useState(o?.name ?? ''), [is, setIs] = useState(false), [q, setQ] = useState('');
  if (!o) return null;
  const sevmem: string[] = s.k.dislike[o.me]?.data.m ?? [], bul = q.trim() ? Object.entries(arsiv.malzemeler).filter(([k, x]) => sade(x.ad).includes(sade(q.trim())) && !sevmem.includes(k)).slice(0, 8) : [];
  const foto = async () => { setIs(true); try { const f = await fotoSec(false, true); if (f) await ben({ p_photo: f }); } catch { olmadi(); } setIs(false); };
  const paylas = async () => { const m = `Soframıza katıl! Bağlantıyı aç, adını yaz.\n${davetBaglantisi(o.code)}`; try { if (Platform.OS === 'web' && !navigator.share) throw 0; await Share.share({ message: m }); } catch { await Clipboard.setStringAsync(m).catch(() => {}); if (Platform.OS === 'web') bilgi('Davet kopyalandı'); } };
  return (
    <Ekran geri baslik="Ayarlar">
      <Kart style={{ alignItems: 'center', gap: 14 }}>
        <Bas etiket="Profil fotoğrafını değiştir" onPress={foto}><Avatar u={u} boy={116} /><View style={{ position: 'absolute', right: -2, bottom: -2, backgroundColor: R.seftaliKoyu, borderRadius: 22, padding: 10, borderWidth: 3, borderColor: R.kart }}>{is ? <ActivityIndicator color={R.beyaz} size="small" /> : <Ikon ad="foto" boy={20} renk={R.beyaz} />}</View></Bas>
        <Giris value={ad} onChangeText={setAd} onBlur={() => ad.trim() && ad.trim() !== u?.name && ben({ p_name: ad.trim() }).catch(olmadi)} maxLength={30} accessibilityLabel="Adın" style={{ alignSelf: 'stretch', textAlign: 'center' }} />
      </Kart>
      <Kart style={{ gap: 14 }}>
        <T b boy={21}>Soframız</T>
        {sef ? <Giris value={sofra} onChangeText={setSofra} onBlur={() => sofra.trim() && sofra.trim() !== o.name && ben({ p_home: sofra.trim() }).catch(olmadi)} maxLength={40} accessibilityLabel="Sofranın adı" /> : <T k boy={18}>{o.name}</T>}
        <View style={{ backgroundColor: R.fistikAcik, borderRadius: 22, padding: 16, alignItems: 'center' }}><T boy={15}>Katılma kodu</T><T b boy={36} selectable renk={R.fistikKoyu} style={{ letterSpacing: 6 }}>{o.code}</T></View>
        <Dugme kucuk ad="Ailene gönder" ikon="gonder" onPress={paylas} />
        {uyeler(s).map((x) => <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Avatar u={x} boy={46} /><T k boy={18} style={{ flex: 1 }}>{x.name}{x.id === o.me ? ' (sen)' : ''}</T>{x.chef ? <Rozet ad="👩‍🍳 Şef" /> : sef && <Dugme kucuk tur="acik" ad="Şef yap" onPress={() => sor(`${x.name} şef olsun mu?`, 'Menüye bundan sonra o karar verir.', 'Şef yap', () => ben({ p_chef: x.id }).catch(olmadi))} />}{sef && x.id !== o.me && <Dugme kucuk tur="bos" ad="Çıkar" onPress={() => sor(`${x.name} sofradan çıksın mı?`, 'İsterse kodla yeniden katılabilir.', 'Çıkar', () => ben({ p_remove: x.id }).catch(olmadi))} style={{ paddingHorizontal: 6 }} />}</View>)}
        <T boy={14} renk={R.soluk}>Menüye şef karar verir, diğerleri öneri yapar.</T>
      </Kart>
      {sef && <Kart style={{ gap: 14 }}>
        <T b boy={20}>Evdeki kişiler</T><T boy={15} renk={R.soluk}>Boy ve kiloya göre kime ne kadar yemek gerektiğini hesaplarız.</T>{kisiler(s).length > 0 && <T k>{kisiler(s).map((k) => k.ad).join(', ')}</T>}
        <Dugme kucuk tur="acik" ikon="kisi" ad={kisiler(s).length ? 'Kişileri düzenle' : 'Kişileri ekle'} onPress={() => router.push('/kisiler')} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><T b boy={20}>Genelde kaç kişiyiz?</T><Sayac n={a.kisi} set={(n) => yaz('set', 'sofra', { ...a, kisi: n })} /></View>
        <T b boy={20}>Her gün neleri soralım?</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{KATLAR.map((k) => { const v = a.sira.includes(k.id); return <Hap key={k.id} ad={`${k.e} ${k.ad}`} secili={v} onPress={() => { const y = KATLAR.map((x) => x.id).filter((x) => (x === k.id ? !v : a.sira.includes(x))); if (y.length) yaz('set', 'sofra', { ...a, sira: y }); }} />; })}</View>
      </Kart>}
      <Kart style={{ gap: 12 }}>
        <T b boy={20}>Sevmediklerim</T><T boy={15} renk={R.soluk}>Bunların olduğu yemekler sana önerilmez, şef de senin sevmediğini görür.</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{sevmem.map((k) => <Hap key={k} secili ad={`${arsiv.malzemeler[k]?.ad} ✕`} onPress={() => yaz('dislike', o.me, { m: sevmem.filter((x) => x !== k) })} />)}</View>
        <Giris value={q} onChangeText={setQ} placeholder="Malzeme ara (ör. bamya)" /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{bul.map(([k, x]) => <Hap key={k} ad={`+ ${x.ad}`} onPress={() => { yaz('dislike', o.me, { m: [...sevmem, k] }); setQ(''); }} />)}</View>
      </Kart>
      <RamazanAyari />
      <Kart style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}><View style={{ flex: 1 }}><T b boy={20}>Bildirimler</T><T boy={15} renk={R.soluk}>Mesajlar ve belli olan menü</T></View><Switch accessibilityLabel="Bildirimler" value={s.bildirim} trackColor={{ true: R.fistik, false: R.cizgi }} thumbColor={R.beyaz} onValueChange={async (v) => { if (!v) bildirimKapat().catch(() => {}); else if (!(await bildirimAc().catch(() => false))) bilgi('Bildirimler kapalı', Platform.OS === 'web' ? 'Önce uygulamayı ana ekranına ekle, sonra buradan aç.' : 'Telefonunun ayarlarından Eat App için bildirimlere izin ver.'); }} /></View>
        {s.bildirim && Platform.OS !== 'web' && <View style={{ gap: 8 }}><T k>“Bugün ne yiyoruz?” hatırlatması</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{[9, 11, 14, 16, 17, 18].map((h) => <Hap key={h} ad={`${String(h).padStart(2, '0')}.00`} secili={s.saat === h} onPress={() => hatirlat(h)} />)}</View></View>}
      </Kart>
      <Dugme kucuk tur="bos" ad="Fotoğrafların ve değerlerin kaynağı" onPress={() => router.push('/kaynaklar')} />
      <Dugme kucuk tur="bos" ikon="cikis" ad="Oturumdan çık" onPress={() => sor('Sofradan kalkıyor musun?', uyeler(s).length < 2 ? 'Sofrada tek kişisin. Çıkarsan geçmişin, tariflerin ve sohbetin tamamen silinir.' : 'Bu telefondaki bilgiler silinir. Kodla yeniden katılabilirsin.', 'Çık', () => ayril().catch(olmadi))} />
      {!!ithafYazi && <View style={{ alignItems: 'center', gap: 14, paddingVertical: 26 }}>
        <T boy={24} renk={R.bal} style={{ letterSpacing: 10 }}>★ ★ ★</T>
        {ithaf && <View style={{ padding: 9, backgroundColor: R.kart, borderRadius: 34, boxShadow: '0 10px 30px rgba(160,90,50,.2)' }}><Image source={ithaf} style={{ width: 212, height: 212, borderRadius: 26 }} contentFit="cover" accessibilityLabel={ithafYazi} /></View>}
        <T b boy={25} orta>{ithafYazi}</T>
        <T boy={24} renk={R.bal} style={{ letterSpacing: 10 }}>★ ★ ★</T>
      </View>}
    </Ekran>
  );
}
