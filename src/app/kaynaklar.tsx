import { Linking, View } from 'react-native';
import { arsiv } from '../lib/arsiv';
import { R } from '../lib/tema';
import { Bas, Ekran, Kart, T } from '../ui/parca';
export default function Kaynaklar() {
  return (
    <Ekran geri baslik="Kaynaklar">
      <Kart style={{ gap: 8 }}><T b boy={19}>Besin değerleri</T><T boy={15}>Malzemelerin 100 gramdaki değerleri ABD Tarım Bakanlığı’nın (USDA) açık besin tablosundan alınır. Yufka, güllaç, nar ekşisi gibi orada bulunmayan yerel ürünlerde ortalama etiket değerleri kullanılır. Sonuçlar yaklaşıktır.</T></Kart>
      <Kart style={{ gap: 8 }}><T b boy={19}>Ürün çizimleri</T><T boy={15}>Çoğu Microsoft’un açık kaynak Fluent Emoji çizimleridir (MIT lisansı).</T></Kart>
      <T b boy={20}>Videolar ve yemek fotoğrafları</T><T boy={15} renk={R.soluk}>Hepsi doğrudan YouTube’dan, sahiplerinin kanalından gösterilir. Emeklerine teşekkürler. Bir tarife dokunursan videosu YouTube’da açılır.</T>
      {arsiv.tarifler.filter((t) => t.v).map((t) => <Bas key={t.id} rol="link" etiket={`${t.ad}, ${t.vk}`} onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${t.v}`)}><View><T k boy={15}>{t.ad}</T><T boy={13} renk={R.soluk}>{t.vk}</T></View></Bas>)}
    </Ekran>
  );
}
