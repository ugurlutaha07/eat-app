import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { besin } from '../../lib/arsiv';
import { benKim, gun, gunYaz, haberVer, kimlik, kur, oku, sefMi, tarif, useDepo, uye, uyeler, yaz } from '../../lib/depo';
import { fotoSec } from '../../lib/foto';
import { secimAl } from '../../lib/sec';
import { golge, R, renkSec } from '../../lib/tema';
import { Avatar, Bas, bilgi, Bos, Giris, OzelFoto, Resim, sor, T, Yuvar } from '../../ui/parca';

export default function Sohbet() {
  const s = useDepo(), i = useSafeAreaInsets(), [m, setM] = useState(''), [is, setIs] = useState(false), [buyuk, setBuyuk] = useState<string | null>(null), me = s.oturum!.me;
  const l = useMemo(() => Object.entries(s.k.msg).map(([id, x]) => ({ id, by: x.by, ...x.data })).sort((a, b) => b.at - a.at), [s.k.msg]);
  useFocusEffect(useCallback(() => { const en = Math.max(Date.now(), l[0]?.at ?? 0); if (l[0] && oku().okundu < l[0].at) kur({ okundu: en }); }, [l]));
  const yolla = (x: { text?: string; foto?: string; tarif?: string }) => { yaz('msg', kimlik(), { text: '', ...x, at: Date.now() }); haberVer(benKim(s)?.name ?? '', x.text || (x.foto ? '📷 Fotoğraf gönderdi' : `Bir yemek önerdi: ${tarif(x.tarif!)?.ad}`), '/sohbet'); };
  const foto = async () => { setIs(true); try { const f = await fotoSec(); if (f) yolla({ foto: f }); } catch { bilgi('Fotoğraf gönderilemedi', 'İnternetini kontrol edip tekrar dener misin?'); } setIs(false); };
  const saat = (a: number) => new Date(a).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: R.zemin }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: i.top + 12, paddingHorizontal: 18, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><T b boy={28}>{s.oturum!.name}</T><T boy={14} renk={R.soluk} numberOfLines={1}>{uyeler(s).map((u) => u.name).join(', ')}</T></View><View style={{ flexDirection: 'row' }}>{uyeler(s).slice(0, 4).map((u, n) => <View key={u.id} style={{ marginLeft: n ? -12 : 0 }}><Avatar u={u} boy={42} cerceve={R.zemin} /></View>)}</View></View>
      {!l.length ? <View style={{ flex: 1, padding: 18, justifyContent: 'center' }}><Bos e="💬" ad="Sofra sohbeti burada" alt="Mesaj yaz, fotoğraf gönder ya da bir yemek öner." /></View> :
        <FlatList data={l} inverted keyExtractor={(x) => x.id} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 12, gap: 6 }} renderItem={({ item: x, index: n }) => {
          const b = x.by === me, u = uye(x.by, s), once = l[n + 1], ayni = once?.by === x.by && x.at - once.at < 3e5, yeniGun = !once || gun(0, new Date(once.at)) !== gun(0, new Date(x.at)), t = x.tarif ? tarif(x.tarif, s) : null;
          return (
            <View>
              {yeniGun && <T orta k boy={13} renk={R.soluk} style={{ marginVertical: 12 }}>{gunYaz(gun(0, new Date(x.at)))}</T>}
              <View style={{ flexDirection: 'row', justifyContent: b ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 8, marginTop: ayni ? 0 : 8 }}>
                {!b && <View style={{ width: 36 }}>{(!ayni || yeniGun) && <Avatar u={u} boy={36} />}</View>}
                <Pressable accessibilityLabel={`${u?.name}: ${x.text || t?.ad || 'fotoğraf'}`} onLongPress={() => (b || sefMi(s)) && sor('Mesaj silinsin mi?', x.text || 'Bu mesaj herkesten silinir.', 'Sil', () => yaz('msg', x.id, null))} onPress={() => t ? router.push(`/tarif/${t.id}`) : x.foto && setBuyuk(x.foto)}
                  style={[{ maxWidth: '78%', backgroundColor: b ? R.seftaliAcik : R.kart, borderRadius: 24, borderBottomRightRadius: b ? 8 : 24, borderBottomLeftRadius: b ? 24 : 8, padding: x.foto || t ? 6 : 13, paddingHorizontal: x.foto || t ? 6 : 16 }, golge]}>
                  {!b && !ayni && <T k boy={13} renk={renkSec(x.by)} style={x.foto || t ? { paddingHorizontal: 8, paddingTop: 4 } : null}>{u?.name}</T>}
                  {x.foto && <OzelFoto id={x.foto} style={{ width: 230, height: 230, borderRadius: 19 }} />}
                  {t && <View style={{ width: 230 }}><Resim genis t={t} style={{ height: 140, borderRadius: 19 }} /><View style={{ padding: 8 }}><T b boy={18}>{t.ad}</T><T boy={14} renk={R.soluk}>{besin(t).kcal} kcal · {t.hz + t.ps} dk · Tarife bak</T></View></View>}
                  {!!x.text && <T boy={17}>{x.text}</T>}<T boy={11} renk={R.soluk} style={{ alignSelf: 'flex-end', paddingHorizontal: x.foto || t ? 8 : 0 }}>{saat(x.at)}</T>
                </Pressable>
              </View>
            </View>); }} />}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 10 }}>
        <Yuvar ikon="kap" etiket="Yemek öner" boy={50} renk={R.seftaliKoyu} onPress={() => secimAl('', (id) => yolla({ tarif: id }))} />{is ? <ActivityIndicator style={{ width: 50, height: 50 }} color={R.seftali} /> : <Yuvar ikon="foto" etiket="Fotoğraf gönder" boy={50} renk={R.seftaliKoyu} onPress={foto} />}
        <Giris value={m} onChangeText={setM} placeholder="Mesaj yaz" multiline rows={1} maxLength={1000} style={{ flex: 1, maxHeight: 130, minHeight: 50, paddingVertical: 12, borderRadius: 25 }} />
        <Yuvar ikon="gonder" etiket="Gönder" boy={50} zemin={m.trim() ? R.seftaliKoyu : R.cizgi} renk={R.beyaz} onPress={() => { const x = m.trim(); if (x) { setM(''); yolla({ text: x }); } }} />
      </View>
      <Modal visible={!!buyuk} transparent animationType="fade" onRequestClose={() => setBuyuk(null)}><Bas etiket="Fotoğrafı kapat" onPress={() => setBuyuk(null)} style={{ flex: 1, backgroundColor: 'rgba(40,22,14,.94)', justifyContent: 'center' }}>{buyuk && <OzelFoto id={buyuk} sigdir style={{ width: '100%', height: '80%', backgroundColor: 'transparent' }} />}</Bas></Modal>
    </KeyboardAvoidingView>
  );
}
