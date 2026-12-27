import { useFonts } from 'expo-font';
import { Nunito_600SemiBold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { bildirimAc, bildirimDinle } from '../lib/bildirim';
import { basla, useDepo } from '../lib/depo';
import { ithafPaylas } from '../lib/foto';
import { R } from '../lib/tema';
import { Karsilama } from '../ui/karsilama';

SplashScreen.preventAutoHideAsync().catch(() => {});
export default function Kok() {
  const [f, hata] = useFonts({ EatBaloo: require('../../assets/yazi/EatBaloo-Bold.ttf'), Nunito_600SemiBold, Nunito_800ExtraBold });
  const s = useDepo(), tamam = (f || !!hata) && s.hazir;
  useEffect(() => { basla(); return bildirimDinle(); }, []);
  useEffect(() => { if (tamam) { SplashScreen.hideAsync().catch(() => {}); if (s.oturum && s.bildirim) bildirimAc(false); } }, [tamam]);
  useEffect(() => { if (s.rev && s.uyeler.length) ithafPaylas().catch(() => {}); }, [s.oturum?.code, s.rev > 0]);
  if (!tamam) return <View style={{ flex: 1, backgroundColor: R.zemin }} />;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: Platform.OS === 'web' ? '#FBE6D3' : R.zemin }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', backgroundColor: R.zemin }}>
          {s.oturum ? (
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: R.zemin } }}>
              <Stack.Screen name="(sekme)" options={{ animation: 'none' }} />
              <Stack.Screen name="oyla" options={{ gestureEnabled: false }} />
              <Stack.Screen name="pisir/[id]" options={{ gestureEnabled: false }} />
              <Stack.Screen name="sec" options={{ presentation: 'modal' }} />
            </Stack>
          ) : <Karsilama />}
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
