import { SITE, SUNUCU, ANAHTAR } from './ayar';
import { kur, oku, rpc } from './depo';
const kayit = () => navigator.serviceWorker?.getRegistration();
export async function bildirimAc(sorarak = true): Promise<boolean> {
  try {
    const r = await kayit(); if (!r || !('PushManager' in window) || !('Notification' in window)) return false;
    if (Notification.permission !== 'granted') { if (!sorarak || (await Notification.requestPermission()) !== 'granted') { kur({ bildirim: false }); return false; } }
    let a = await r.pushManager.getSubscription();
    if (!a) {
      const { key } = await (await fetch(`${SUNUCU}/functions/v1/bildir`, { method: 'POST', headers: { apikey: ANAHTAR, 'content-type': 'application/json' }, body: '{"anahtar":1}' })).json();
      a = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    }
    await rpc('push_on', { p_token: oku().oturum!.token, p_kind: 'web', p_target: JSON.stringify(a) });
    kur({ bildirim: true }); return true;
  } catch { return false; }
}
export async function bildirimKapat() {
  const a = await (await kayit())?.pushManager?.getSubscription();
  if (a) { await rpc('push_off', { p_token: oku().oturum!.token, p_target: JSON.stringify(a) }).catch(() => {}); await a.unsubscribe(); }
  kur({ bildirim: false });
}
export async function hatirlat(saat: number) { kur({ saat }); }
export async function ramazanKur() {}
export async function zamanlaBitti(_s: number, _m: string): Promise<string | null> { return null; }
export const zamanlaIptal = (_i: string | null) => {};
export function bildirimDinle() { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(`${SITE}/sw.js`).catch(() => {}); return () => {}; }
