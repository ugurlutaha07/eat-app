import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { besin, katBul } from '../lib/arsiv';
import { gun, gunYaz, haberVer, menu, oku, sefMi, tarif, useDepo } from '../lib/depo';
import { menuKaydet, menuKcal, onerMenu } from '../lib/oner';
import { secimAl } from '../lib/sec';
import { Kimler } from '../ui/kimler';
import { varsayilan } from '../lib/kisiler';
import { R } from '../lib/tema';
import { Bas, Dugme, Ekran, Kart, Resim, Rozet, T, Yuvar } from '../ui/parca';
export default function Hafta() {
  const s = useDepo(), sef = sefMi(s), gunler = [0, 1, 2, 3, 4, 5, 6].map((x) => gun(x));
  const [kisi, setKisi] = useState(varsayilan(s).kisi), [kim, setKim] = useState(varsayilan(s).kim), [tur, setTur] = useState(1), [d, setD] = useState<Record<string, string[]>>(() => Object.fromEntries(gunler.map((g) => [g, menu(g, s)?.d ?? []])));
  const goster = (g: string) => sef ? d[g] ?? [] : menu(g, s)?.d ?? [], degisen = gunler.filter((g) => JSON.stringify(d[g]) !== JSON.stringify(menu(g, s)?.d ?? []));
  const doldur = (hep: boolean) => { const y = { ...d }, k = new Set(hep ? [] : Object.values(d).flat()); for (const g of gunler) if (hep || !d[g]?.length) y[g] = onerMenu(g, k, 'h' + tur, oku()); setTur(tur + 1); setD(y); };
  const kaydet = () => { menuKaydet(degisen.map((g) => [g, d[g]]), kisi, kim); haberVer('Haftanın menüsü hazır 🗓️', 'Bu hafta neler var, gel bak.', '/takvim'); router.back(); };
  return (
    <Ekran geri baslik="Haftalık menü" alt={sef ? 'Boş günleri dolduralım, beğenmediğini değiştir.' : 'Şefimizin bu haftaki planı'} sabit={sef ? <Dugme tur="yesil" ikon="tik" ad={degisen.length ? 'Haftayı onayla' : 'Değişiklik yok'} kapali={!degisen.length} onPress={kaydet} /> : undefined}>
      {sef && <><Kimler kisi={kisi} kim={kim} set={(k, l) => { setKisi(k); setKim(l); }} /><Kart style={{ gap: 12, backgroundColor: R.balAcik }}><Dugme kucuk ad="Boş günleri doldur" onPress={() => doldur(false)} kapali={!gunler.some((g) => !d[g]?.length)} /><Dugme kucuk tur="acik" ikon="yenile" ad="Baştan öner" onPress={() => doldur(true)} /></Kart></>}
      {gunler.map((g) => { const l = goster(g); return (
        <Kart key={g} style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}><T b boy={20} style={{ flex: 1 }}>{gunYaz(g)}</T>{l.length > 0 && <Rozet ad={`${menuKcal(l, s)} kcal`} />}</View>
          {!l.length && <T renk={R.soluk}>Henüz bir şey seçilmedi.</T>}
          {l.map((id) => { const t = tarif(id, s); return t ? <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Bas etiket={t.ad} onPress={() => router.push(`/tarif/${id}?g=${g}`)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Resim kucuk t={t} style={{ width: 54, height: 54, borderRadius: 16 }} /><View style={{ flex: 1 }}><T k boy={17}>{t.ad}</T><T boy={13} renk={R.soluk}>{katBul(t.kat).ad} · {besin(t).kcal} kcal</T></View></Bas>
            {sef && <><Yuvar ikon="yenile" etiket={`${t.ad} yerine başkasını seç`} boy={44} zemin={R.seftaliAcik} renk={R.seftaliKoyu} onPress={() => secimAl(t.kat, (y) => setD((e) => ({ ...e, [g]: e[g].map((z) => z === id ? y : z) })))} /><Yuvar ikon="carpi" etiket={`${t.ad} çıkar`} boy={44} zemin={R.gulAcik} renk={R.gul} onPress={() => setD({ ...d, [g]: d[g].filter((z) => z !== id) })} /></>}</View> : null; })}
          {sef && <Dugme kucuk tur="acik" ikon="arti" ad="Yemek ekle" onPress={() => secimAl('', (y) => setD((e) => ({ ...e, [g]: [...new Set([...(e[g] ?? []), y])] })))} />}
        </Kart>); })}
    </Ekran>
  );
}
