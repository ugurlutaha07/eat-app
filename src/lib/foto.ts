import AsyncStorage from '@react-native-async-storage/async-storage';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { Image, Platform } from 'react-native';
import { oku, rpc, sefMi, yaz } from './depo';
import { ithafOzel } from './ithaf';

const bellek = new Map<string, string>(), yolda = new Map<string, Promise<string | null>>();
// Telefonda dosyaya, tarayıcıda önbelleğe yazılır; aynı fotoğraf ikinci kez indirilmez.
async function diskOku(id: string) {
  if (Platform.OS === 'web') { try { const r = await (await caches.open('foto')).match('/f/' + id); return r ? await r.text() : null; } catch { return null; } }
  const { File, Paths } = require('expo-file-system'); const f = new File(Paths.document, `f_${id}.txt`); return f.exists ? (f.textSync() as string) : null;
}
async function diskYaz(id: string, b: string) {
  try {
    if (Platform.OS === 'web') { await (await caches.open('foto')).put('/f/' + id, new Response(b)); return; }
    const { File, Paths } = require('expo-file-system'); const f = new File(Paths.document, `f_${id}.txt`); if (!f.exists) f.create(); f.write(b);
  } catch {}
}
export function fotoGetir(id: string) {
  if (bellek.has(id)) return Promise.resolve(bellek.get(id)!);
  let p = yolda.get(id);
  if (!p) {
    p = (async () => {
      let b = await diskOku(id).catch(() => null);
      if (!b && oku().oturum) { b = await rpc<string>('photo_get', { p_token: oku().oturum!.token, p_id: id }); if (b) diskYaz(id, b); }
      if (!b) return null; const u = 'data:image/jpeg;base64,' + b; bellek.set(id, u); return u;
    })().catch(() => null).finally(() => yolda.delete(id));
    yolda.set(id, p);
  }
  return p;
}
export function useFoto(id?: string | null) {
  const [u, k] = useState<string | null>(id ? bellek.get(id) ?? null : null);
  useEffect(() => { let c = true; if (!id) k(null); else fotoGetir(id).then((x) => c && k(x)); return () => { c = false; }; }, [id]);
  return u;
}
/** Fotoğraf seçtirir/çektirir, küçültüp yükler ve kimliğini döndürür. */
export async function fotoSec(kamera = false, kare = false): Promise<string | null> {
  if (kamera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return null;
  const a = { mediaTypes: ['images'] as any, quality: 0.9, allowsEditing: kare, aspect: [1, 1] as [number, number] };
  const r = kamera ? await ImagePicker.launchCameraAsync(a) : await ImagePicker.launchImageLibraryAsync(a);
  const x = r.canceled ? null : r.assets[0]; if (!x) return null;
  const hedef = kare ? 400 : 1100, c = ImageManipulator.manipulate(x.uri);
  if (Math.max(x.width, x.height) > hedef) c.resize(x.width >= x.height ? { width: hedef } : { height: hedef });
  return yukle(c);
}
async function yukle(c: ReturnType<typeof ImageManipulator.manipulate>) {
  const s = await (await c.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.72, base64: true });
  const b = s.base64!.replace(/^data:[^,]+,/, '');
  const id = await rpc<string>('photo_put', { p_token: oku().oturum!.token, p_data: b });
  bellek.set(id, 'data:image/jpeg;base64,' + b); diskYaz(id, b); return id;
}
/** Ayarların altındaki fotoğrafı aileye taşır; açık sitede durmaz, yalnızca bu sofradakiler görür. */
export async function ithafPaylas() {
  if (!ithafOzel || !oku().rev || !sefMi() || oku().k.set.ithaf?.data.yazi) return;
  const uri = Image.resolveAssetSource(ithafOzel.foto)?.uri; if (!uri) return;
  const foto = await yukle(ImageManipulator.manipulate(uri).resize({ width: 600 })); yaz('set', 'ithaf', { foto, yazi: ithafOzel.yazi });
}
