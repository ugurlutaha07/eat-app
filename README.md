<p align="center"><img src="public/ikon-192.png" width="112" alt="Eat App simgesi"></p>
<h1 align="center">Eat App</h1>
<p align="center">"Bugün ne pişirsek?" sorusuna ailece cevap.</p>
<p align="center"><a href="https://ugurlutaha07.github.io/eat-app/"><b>Uygulamayı aç</b></a></p>

![Bugünün sofrası, oylama, menü seçimi ve tarif ekranları](gorseller/ekranlar-1.jpg)

Herkes canının çektiği yemekleri sağa kaydırır, şef menüye karar verir. Alışveriş listesi kendiliğinden hazırlanır.

## Neler var?

- **Yüzlerce tarif:** Türk mutfağı, pizza, hamburger, makarna ve bol bol tatlı. Hepsi fotoğraflı, videolu ve kalorili.
- **Birlikte seçme:** çorba, ana yemek, pilav, salata, tatlı... Her biri için ayrı ayrı kaydır, oyunu ver.
- **Kişiye göre miktar:** şef evdekilerin boyunu ve kilosunu yazar, o gün sofrada kim varsa seçer. Malzemeler ona göre hesaplanır.
- **Resimli anlatım:** her adım çizimle gösterilir. Pişirme ekranında yazılar büyüktür, süreler tek dokunuşla başlar.
- **Evdekilerle pişir:** evde ne olduğunu işaretle, ona uygun yemekler öne gelsin.
- **Haftalık plan ve geçmiş:** ne yediniz, neyi sevdiniz, hepsi takvimde.
- **Ramazan, bayram ve misafir:** iftar ve sahur saatleri, hazır sofralar.
- **Kendi tariflerin:** fotoğrafıyla ekle, ailen de görsün.
- **Aile sohbeti:** mesaj, fotoğraf ve tarif paylaş.

![Evdeki kişiler, pişirme, takvim ve sohbet ekranları](gorseller/ekranlar-2.jpg)

## Kurulum

Uygulama verilerini senin açacağın ücretsiz bir [Supabase](https://supabase.com) projesinde tutar. Böylece sofranın bilgileri yalnızca sende kalır. Bir kişi bunu bir kez kurar, ailenin geri kalanı davetle girer.

### 1. Supabase projeni aç

1. [supabase.com](https://supabase.com) adresinde hesap aç ve **New project** ile yeni bir proje oluştur.
2. Soldan **SQL Editor**'ü aç. [`sunucu/kurulum.sql`](sunucu/kurulum.sql) dosyasının tamamını yapıştırıp **Run**'a bas.
3. **Project Settings > API Keys** sayfasından **Publishable key**'i, **Data API** sayfasından proje adresini (`https://...supabase.co`) kopyala.

> **Secret key**'i hiçbir yere yazma ve kimseyle paylaşma. Uygulamanın ona ihtiyacı yok.

### 2. Uygulamayı aç

**Siteden:** [ugurlutaha07.github.io/eat-app](https://ugurlutaha07.github.io/eat-app/) adresini aç, proje adresini ve publishable anahtarı yaz.

- iPhone'da ana ekrana eklemek için Safari'de Paylaş düğmesine bas, "Ana Ekrana Ekle"yi seç.
- Android'de Chrome'un üç nokta menüsünden "Ana ekrana ekle"yi seç.

**Bilgisayardan telefona:** iPhone için Mac, Xcode, Node 24 ve bir Apple hesabı gerekir. Android için Android Studio yeterlidir.

```bash
git clone https://github.com/ugurlutaha07/eat-app.git
cd eat-app
npm install
cp .env.example .env.local
```

`.env.local` dosyasını aç, proje adresini ve publishable anahtarı yaz. `app.json` içindeki `bundleIdentifier` değerini kendine göre değiştir. Sonra telefonunu kabloyla bağla:

```bash
npx expo run:ios --device --configuration Release
```

```bash
npx expo run:android --device --variant release
```

### 3. Aileni çağır

1. **Oturum başlat**'a dokun. Menüye karar verecek şef sen olursun, istersen sonra değiştirirsin.
2. Ayarlar'dan davet bağlantını paylaş. Bağlantıyı açan herkes sofrana katılabilir, bu yüzden yalnızca ailene gönder.

### 4. Bildirimler (isteğe bağlı)

1. Supabase'de **Edge Functions** bölümünden `bildir` adında bir fonksiyon oluştur, içine [`sunucu/bildir/index.ts`](sunucu/bildir/index.ts) dosyasını yapıştır.
2. Fonksiyonun ayarlarından **Verify JWT** seçeneğini kapat. Fonksiyon, gönderenin sofranın üyesi olduğunu kendisi kontrol eder.
3. Site bildirimleri böylece çalışır. Telefona kurduğun iPhone uygulaması için ücretli Apple geliştirici hesabından alacağın APNs anahtarını `APNS_KEY`, `APNS_KEY_ID`, `APNS_TEAM_ID` ve `APNS_TOPIC` adlarıyla fonksiyonun gizli değerlerine ekle.

## Bilmen gerekenler

- Yemek fotoğrafları ve videolar YouTube'daki sahiplerine aittir, oradan gösterilir. Kanal adları her tarifte ve uygulamanın kaynaklar sayfasında yazar.
- Kalori ve porsiyonlar yaklaşıktır, sağlık tavsiyesi değildir.
- Uygulamanın kodu [MIT lisansıyla](LICENSE) açıktır.
