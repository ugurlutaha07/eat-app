import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { gun, gunYaz, menu, puan, tarif, tarifler, tarih, useDepo, uye } from '../../lib/depo';
import { menuKcal } from '../../lib/oner';
import { golge, R } from '../../lib/tema';
import { MenuKolaj } from '../../ui/menukart';
import { Avatar, Bas, Bos, Dugme, Ekran, Resim, Rozet, T, Yildizlar, Yuvar } from '../../ui/parca';

export default function Takvim() {
  const s = useDepo(), bugun = gun(), [ay, setAy] = useState(0), simdi = new Date(), ilk = new Date(simdi.getFullYear(), simdi.getMonth() + ay, 1);
  const bosluk = (ilk.getDay() + 6) % 7, son = new Date(ilk.getFullYear(), ilk.getMonth() + 1, 0).getDate();
  const gecmis = Object.keys(s.k.menu).filter((g) => g <= bugun).sort().reverse();
  const sevilen = tarifler(s).map((t) => ({ t, p: puan(t.id, s) })).filter((x) => x.p && x.p.ort >= 4).sort((a, b) => b.p!.ort - a.p!.ort || b.p!.n - a.p!.n).slice(0, 8);
  const buAy = gecmis.filter((g) => g.startsWith(gun(0, ilk).slice(0, 7))), ort = buAy.length ? Math.round(buAy.reduce((a, g) => a + menuKcal(menu(g, s)!.d, s), 0) / buAy.length / 10) * 10 : 0;
  return (
    <Ekran baslik="Soframız" alt="Ne yedik, ne yiyeceğiz" sag={<Dugme kucuk ad="Haftayı planla" onPress={() => router.push('/hafta')} />}>
      <View style={[{ backgroundColor: R.kart, borderRadius: 30, padding: 14, gap: 10 }, golge]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}><Yuvar ikon="geri" etiket="Önceki ay" boy={44} zemin={R.zemin} onPress={() => setAy(ay - 1)} /><T b boy={21} orta style={{ flex: 1 }}>{ilk.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}</T><Yuvar ikon="ileri" etiket="Sonraki ay" boy={44} zemin={R.zemin} onPress={() => setAy(ay + 1)} /></View>
        <View style={{ flexDirection: 'row' }}>{['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((x) => <T key={x} k boy={13} orta renk={R.soluk} style={{ flex: 1 }}>{x}</T>)}</View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Array.from({ length: bosluk }, (_, x) => <View key={'b' + x} style={{ width: '14.28%' }} />)}
          {Array.from({ length: son }, (_, x) => { const g = gun(x, ilk), m = menu(g, s), t = m && (m.d.map((d) => tarif(d, s)).find((y) => y?.kat === 'ana') ?? tarif(m.d[0], s)); return (
            <Bas key={g} etiket={gunYaz(g)} onPress={() => router.push(`/gun/${g}`)} style={{ width: '14.28%', aspectRatio: 1, padding: 2.5 }}>
              {t ? <Resim kucuk t={t} style={{ flex: 1, borderRadius: 14, borderWidth: g === bugun ? 3 : 0, borderColor: R.seftali }}><View style={{ position: 'absolute', left: 3, bottom: 3, backgroundColor: R.kart, borderRadius: 8, minWidth: 20, paddingHorizontal: 3 }}><T k boy={11} orta>{x + 1}</T></View></Resim>
                : <View style={{ flex: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: g === bugun ? R.seftaliAcik : 'transparent' }}><T k={g === bugun} boy={15} renk={g === bugun ? R.seftaliKoyu : R.soluk}>{x + 1}</T></View>}
            </Bas>); })}
        </View>
        {buAy.length > 0 && <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}><Rozet ad={`${buAy.length} sofra kuruldu`} zemin={R.fistikAcik} /><Rozet ad={`Günde ortalama ${ort} kcal`} /></View>}
      </View>
      {sevilen.length > 0 && <><T b boy={23}>En sevdiklerimiz</T><ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 18, paddingBottom: 12 }}>{sevilen.map(({ t, p }, n) => <Bas key={t.id} etiket={t.ad} onPress={() => router.push(`/tarif/${t.id}`)} style={[{ width: 150, backgroundColor: R.kart, borderRadius: 26, padding: 8 }, golge]}><Resim t={t} style={{ height: 112, borderRadius: 19 }}>{n < 3 && <T boy={28} style={{ position: 'absolute', top: 2, left: 6 }}>{['🥇', '🥈', '🥉'][n]}</T>}</Resim><View style={{ padding: 6 }}><T b boy={16} numberOfLines={1}>{t.ad}</T><Yildizlar n={p!.ort} boy={15} /></View></Bas>)}</ScrollView></>}
      <T b boy={23}>Neler yedik?</T>
      {!gecmis.length && <Bos e="🍽️" ad="İlk sofrayı kuralım" alt="Menüye karar verdikçe yediklerin burada birikir." />}
      {gecmis.slice(0, 60).map((g) => { const m = menu(g, s)!, pu = Object.entries(s.k.rating).filter(([k]) => k.startsWith(g + '|')); return (
        <Bas key={g} etiket={gunYaz(g)} onPress={() => router.push(`/gun/${g}`)} style={[{ backgroundColor: R.kart, borderRadius: 30, padding: 12, gap: 10 }, golge]}>
          <MenuKolaj d={m.d} boy={170} />
          <View style={{ paddingHorizontal: 6, gap: 4 }}><View style={{ flexDirection: 'row', alignItems: 'center' }}><T b boy={20} style={{ flex: 1 }}>{gunYaz(g)}</T><T boy={14} renk={R.soluk}>{menuKcal(m.d, s)} kcal</T></View><T boy={15} renk={R.soluk}>{m.d.map((x) => tarif(x, s)?.ad).filter(Boolean).join(' · ')}</T>
            {pu.length > 0 && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Yildizlar n={pu.reduce((a, [, x]) => a + x.data.s, 0) / pu.length} /><View style={{ flexDirection: 'row' }}>{[...new Set(pu.map(([, x]) => x.by))].map((u) => <Avatar key={u} u={uye(u, s)} boy={26} />)}</View></View>}</View>
        </Bas>); })}
    </Ekran>
  );
}
