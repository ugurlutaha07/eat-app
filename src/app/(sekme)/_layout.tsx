import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { okunmayan, useDepo } from '../../lib/depo';
import { F, R } from '../../lib/tema';
import { Ikon, type IkonAd } from '../../ui/ikon';

const S: [string, string, IkonAd][] = [['index', 'Bugün', 'ev'], ['tarifler', 'Tarifler', 'kitap'], ['takvim', 'Sofra', 'takvim'], ['sohbet', 'Sohbet', 'sohbet'], ['liste', 'Liste', 'sepet']];
export default function Sekmeler() {
  const s = useDepo(), n = okunmayan(s), i = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false, animation: 'none', tabBarActiveTintColor: R.seftaliKoyu, tabBarInactiveTintColor: R.soluk, tabBarLabelStyle: { fontFamily: F.k, fontSize: 12 }, tabBarLabelPosition: 'below-icon',
      tabBarStyle: { backgroundColor: R.kart, borderTopWidth: 0, height: 66 + i.bottom, paddingTop: 8, borderTopLeftRadius: 28, borderTopRightRadius: 28 }, tabBarBadgeStyle: { backgroundColor: R.gul, fontFamily: F.k }, sceneStyle: { backgroundColor: R.zemin } }}>
      {S.map(([ad, baslik, ikon]) => <Tabs.Screen key={ad} name={ad} options={{ title: baslik, tabBarBadge: ad === 'sohbet' && n ? n : undefined, tabBarIcon: ({ color, focused }) => <Ikon ad={ikon} renk={String(color)} boy={26} kalin={focused ? 2.6 : 2} /> }} />)}
    </Tabs>
  );
}
