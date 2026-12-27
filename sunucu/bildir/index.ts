// Aile üyelerine push bildirimi gönderir. Çağıran, kendi üyelik anahtarıyla doğrulanır.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const yanit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'content-type': 'application/json' } });
const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const metin = (s: string) => new TextEncoder().encode(s);

// Tarayıcı bildirimi anahtarı ilk çağrıda sunucuda üretilir, dışarı yalnızca açık yarısı çıkar.
async function vapid() {
  const oku = async () => Object.fromEntries(((await db.from('server_keys').select()).data ?? []).map((r) => [r.name, r.value]));
  let k = await oku();
  if (!k.vapid_private) {
    const y = webpush.generateVAPIDKeys();
    await db.from('server_keys').upsert([{ name: 'vapid_private', value: y.privateKey }, { name: 'vapid_public', value: y.publicKey }], { onConflict: 'name', ignoreDuplicates: true });
    k = await oku();
  }
  return { publicKey: k.vapid_public, privateKey: k.vapid_private };
}

let jwt = '', jwtAn = 0;
async function apnsJwt() {
  if (jwt && Date.now() - jwtAn < 40 * 60e3) return jwt;
  const pem = Deno.env.get('APNS_KEY'), kid = Deno.env.get('APNS_KEY_ID'), iss = Deno.env.get('APNS_TEAM_ID');
  if (!pem || !kid || !iss) return '';
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----|\\n|\s/g, '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const g = b64u(metin(JSON.stringify({ alg: 'ES256', kid }))) + '.' + b64u(metin(JSON.stringify({ iss, iat: Math.floor(Date.now() / 1000) })));
  jwt = g + '.' + b64u(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, metin(g))));
  jwtAn = Date.now();
  return jwt;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { token, title, body, url, anahtar } = await req.json();
    const v = await vapid();
    if (anahtar) return yanit({ key: v.publicKey });
    const ozet = '\\x' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', metin(String(token))))].map((x) => x.toString(16).padStart(2, '0')).join('');
    const { data: ben } = await db.from('members').select('id,home_id,name').eq('token_hash', ozet).eq('gone', false).maybeSingle();
    if (!ben) return yanit({ error: 'oturum_yok' }, 401);
    const { data: kisiler } = await db.from('members').select('id').eq('home_id', ben.home_id).eq('gone', false).neq('id', ben.id);
    const { data: hedef } = await db.from('push_subs').select().in('member_id', (kisiler ?? []).map((k) => k.id));
    const baslik = String(title || ben.name).slice(0, 80), govde = String(body ?? '').slice(0, 300), yol = String(url || '/').slice(0, 200);
    const j = await apnsJwt();
    const sonuc = await Promise.all((hedef ?? []).map(async (h) => {
      try {
        if (h.kind === 'web') {
          await webpush.sendNotification(JSON.parse(h.target), JSON.stringify({ title: baslik, body: govde, url: yol }),
            { vapidDetails: { subject: Deno.env.get('SUPABASE_URL')!, ...v }, TTL: 86400 });
          return 'ok';
        }
        if (!j) return 'apns_anahtari_yok';
        const r = await fetch(`https://api.${h.sandbox ? 'sandbox.' : ''}push.apple.com/3/device/${h.target}`, {
          method: 'POST',
          headers: { authorization: 'bearer ' + j, 'apns-topic': Deno.env.get('APNS_TOPIC') ?? 'com.tahaugurlu.eatapp', 'apns-push-type': 'alert', 'apns-priority': '10' },
          body: JSON.stringify({ aps: { alert: { title: baslik, body: govde }, sound: 'default' }, body: { url: yol } }),
        });
        if (r.ok) return 'ok';
        const neden = (await r.json().catch(() => ({}))).reason ?? r.status;
        if (['BadDeviceToken', 'Unregistered', 'ExpiredToken'].includes(neden)) await db.from('push_subs').delete().eq('target', h.target);
        return String(neden);
      } catch (e) {
        const kod = (e as { statusCode?: number }).statusCode;
        if (kod === 404 || kod === 410) await db.from('push_subs').delete().eq('target', h.target);
        return 'hata ' + (kod ?? '');
      }
    }));
    return yanit({ sonuc });
  } catch { return yanit({ error: 'istek_hatali' }, 400); }
});
