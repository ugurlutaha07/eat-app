import * as N from 'expo-notifications';
import { router } from 'expo-router';
import { Platform } from 'react-native';
import { gun, kur, oku, rpc } from './depo';
import { saatYaz, vakitler } from './ramazan';

N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
export async function bildirimAc(sorarak = true): Promise<boolean> {
  if (Platform.OS === 'android') await N.setNotificationChannelAsync('default', { name: 'Sofra', importance: N.AndroidImportance.HIGH });
  let i = await N.getPermissionsAsync(); if (!i.granted && sorarak) i = await N.requestPermissionsAsync();
  if (!i.granted) { if (oku().bildirim) kur({ bildirim: false }); return false; }
  if (Platform.OS === 'ios') try {
    const t = await N.getDevicePushTokenAsync();
    // Xcode ile yüklenen kopyalar Apple'ın deneme kanalından bildirim alır.
    await rpc('push_on', { p_token: oku().oturum!.token, p_kind: 'apns', p_target: String(t.data), p_sandbox: process.env.EXPO_PUBLIC_APNS_URETIM !== '1' });
  } catch {}
  kur({ bildirim: true }); await hatirlat(oku().saat); await ramazanKur().catch(() => {}); return true;
}
export async function bildirimKapat() {
  await N.cancelAllScheduledNotificationsAsync();
  if (Platform.OS === 'ios') try { const t = await N.getDevicePushTokenAsync(); await rpc('push_off', { p_token: oku().oturum!.token, p_target: String(t.data) }); } catch {}
  kur({ bildirim: false });
}
export async function hatirlat(saat: number) {
  await N.cancelScheduledNotificationAsync('gunluk').catch(() => {});
  await N.scheduleNotificationAsync({ identifier: 'gunluk', content: { title: 'Bugün ne yiyoruz?', body: 'Birkaç kaydırmayla sen de oyunu ver.', data: { url: '/' } }, trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour: saat, minute: 0 } });
  kur({ saat });
}
/** Önümüzdeki iki haftanın iftar ve sahur hatırlatmaları. Uygulama her açıldığında yenilenir. */
export async function ramazanKur() {
  for (const n of await N.getAllScheduledNotificationsAsync()) if (n.identifier.startsWith('ramazan-')) await N.cancelScheduledNotificationAsync(n.identifier);
  const z = oku().ramazan; if (!z.acik || !oku().bildirim) return;
  const kurBir = async (id: string, an: number, title: string, body: string, url: string) => { if (an > Date.now()) await N.scheduleNotificationAsync({ identifier: 'ramazan-' + id, content: { title, body, sound: true, data: { url } }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(an) } }); };
  for (let i = 0; i < 14; i++) {
    const g = gun(i), v = vakitler(g, z.il);
    if (z.iftar) await kurBir('iftar-' + g, v.iftar.getTime() - z.iftar * 6e4, 'İftar hazırlığı 🌙', `İftar ${saatYaz(v.iftar)} vaktinde. Mutfağa geçme zamanı.`, '/');
    if (z.sahur) await kurBir('sahur-' + g, v.imsak.getTime() - z.sahur * 6e4, 'Sahur vakti 🌙', `İmsak ${saatYaz(v.imsak)} vaktinde. Afiyet olsun.`, '/');
  }
}
export async function zamanlaBitti(sn: number, metin: string) {
  if (!(await N.getPermissionsAsync()).granted) return null;
  return N.scheduleNotificationAsync({ content: { title: 'Süre doldu! ⏰', body: metin, sound: true }, trigger: { type: N.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.max(1, Math.round(sn)) } });
}
export const zamanlaIptal = (id: string | null) => { if (id) N.cancelScheduledNotificationAsync(id).catch(() => {}); };
export function bildirimDinle() {
  const git = (r: N.NotificationResponse | null) => { const u = r?.notification.request.content.data?.url; if (typeof u === 'string' && u.startsWith('/')) setTimeout(() => router.push(u as any), 50); };
  N.getLastNotificationResponseAsync().then(git).catch(() => {});
  const a = N.addNotificationResponseReceivedListener(git); return () => a.remove();
}
