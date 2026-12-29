# Söz Komutanda: çalışma kuralları

Türkçe, tek kişilik, sesle yönetilen savaş oyunu. İki kişi ayrı ayrı, kendi Claude'uyla geliştiriyor. Yanıtlar Türkçe, kısa ve sade olsun; ekip telefondan da okuyor.

## Birlikte çalışma
- İşe başlarken `git pull` ile son sürümü al.
- İki kişi de onay beklemeden yayınlar; diğerinin bakması gerekmez. `main` dalına giren her şey canlı oyuna hemen yansır, o yüzden sıra şöyle:
  1. Yeni dalda çalış (`komut-...`, `harita-...`, `ses-...`).
  2. Bitince `main` dalının son halini kendi dalına al, çakışma varsa iki tarafın işini de koruyarak çöz.
  3. Aşağıdaki "Birleştirmeden önce" denetimlerini yap. Sınav kalıyorsa birleştirme.
  4. Kendin `main` dalına birleştir ve gönder, ne değiştiğini kayıt notuna kısaca yaz.
- `main` geçmişini silme, zorla gönderme (`--force`) yapma. Yayın bozulursa `git revert` ile son değişikliği geri al.
- Dallar küçük ve kısa ömürlü olsun. `js/sahne3d.js` ve `js/oyun.js` satırları çok uzun; aynı anda iki kişi değiştirirse çakışır. Kimin hangi dosyada çalıştığını konuşun.
- Kişisel tercihleri bu dosyaya yazma, burası ortak kurallar için.
- Depo herkese açık: şifre, anahtar, kişisel bilgi koyma.

## Oyunun değişmez istekleri
- Tek kişilik. Asıl komuta sözledir. Dokunarak da yönetilir: birliğe dokunup gideceği yere dokunulur ya da birlikten sürüklenip yolu çizilir; düşmana bırakılırsa saldırır. Taktik kazandırır, kuvvetler birbirine yakındır.
- Kurgu basittir: "Mavi Taht toprağını aldı, on iki savaşta geri al." Her savaşın bir görevi ve öğrettiği tek söz vardır (`GOREV`, `js/veri.js`). Adım adım büyür: ilk savaşta tek birlik (kırk köylü) vardır, subaylar ve ordugâh özellikleri tek tek açılır (`KATIL`, `SANCAK`), her savaş tek yeni şey getirir. İlk Kırklar finale kadar yaşar. Yenilgi asker götürür ama seferi bitirmez. Günün savaşı herkese aynıdır: sıralaması ve günlük serisi vardır, günün ilk zaferi sefer kasasına altın ekler (`Skor`, `seriIsle`).
- Oyun ana menüyle açılır (`giris`, `js/oyun.js`): açılış filmi yok, doğrudan savaş sorusu da yok. Arkada canlı meydan, önde altın ad, sefer bayrağı ve dört kapı durur: günün savaşı, tarihî savaşlar, silahlar, nasıl oynanır; üstte komutan künyesi, ayarlar ve ses düğmesi. Sahne gün batımıdır, komutan ordusunun arkasındadır (`ISIK.menu`, `girisCek`). Ayarlar beş bölümdür (`ayarlar`): yeni ayar uygun bölüme bir satır olarak eklenir. Sefer önce haritayı açar (`seferEkrani`). Yeni ekran eklenirse menüye ya da bir alt sayfasına bağlanır ve "Ana menü" düğmesi olur.
- Her savaştan önce üç çekimlik sahne vardır (`js/acilis.js`): savaşın adı, görev, karşıdaki komutan; “Geç” düğmesi durur, gizli düşman gösterilmez.
- İlk savaşın kartında tek söz öğretilir: oyuncu "Saldırın!" der. Ülke künyeden seçilebilir, seçilmediyse ilk zaferden sonra sorulur. Mikrofon izni yoksa ya da oyuncu istemezse söz dokunarak verilir; oyuncu mikrofonsuz da ilerleyebilmelidir.
- Ses, dokunmanın yapamadığını yapar: "Kaçmayın, yanınızdayım!" sözü dağılan birliği döndürür. Savaşta en çok üç kriz sorusu çıkar, cevap sesle ya da düğmeyle verilir.
- Mikrofon bir dokunuşla açılır, susturulana kadar dinler; basılı tutmak gerekmez. Söz bitince kendiliğinden gönderilir. Konuşurken oyun yavaşlamaz ve duraksamaz, ses yalnız biraz kısılır; zaman yalnız yazarken ve söz listesi açıkken ağırlaşır. Ordular uzakken ve yürüyüş varken zaman kendiliğinden hızlanır (`uzakMi`, `js/oyun.js`); ok menzilinde, çarpışmada, konuşurken ve kriz sorusunda normale döner. Duyulan söz ekranda gösterilmez, yalnız kayıtta durur. Bağırarak söylenen söz de anlaşılmalı.
- Ordular kalabalıktır: hesap birlik başına yüz kişiyle yapılır, meydanda ve yazılarda her biri birkaç askerdir (`KAT`, `kac`, `js/sim.js`; ekrandaki bütçe `BUTCE`, `js/sahne3d.js`). İlk Kırklar ve ilk savaş katlanmaz. Uzaktaki asker iki karede bir hesaplanır. Kare dışındaki asker çizilmez, gölgeyi en sade beden düşürür (`Kit.golge`, `js/asker.js`), sırasına oturan asker itilmez (`a.otur`). Bunlar bozulursa telefonda oyun yavaşlar, asker kayar.
- Savaş düzeni emirleri bütün orduyu paylaştırır: dalga dalga, sırayla ateş, baskı ateşi, çekilirken ateş, mızrak duvarı, ortayı yar, omuz omuza, sancağa toplan, yedek, yorulanı değiştir, geniş hat, kol.
- Emir kesindir ve hemen uygulanır. "Ateş" ateş, "dur" dur demektir; asker itiraz etmez, geciktirmez.
- Birlikler numarasını ve adını tanır: "1. okçu" yalnız birinci okçudur. Çağrılan birlik boğuşurken bile emrini yapar, kaçıyorsa döner (`test/itaat.test.js`).
- Emir almayan ya da emrini bitiren asker savaş aklıyla davranır (`dogac`, `js/sim.js`); "dur", "bekle", "ateş kes" denen birlik kıpırdamaz.
- Ölen asker savaş bitene dek düştüğü yerde kalır. Patlama yakındakileri havaya savurur (`savurma`). Bomba çağına göredir: ateş çömleği, humbara, el bombası (`BOMBA`).
- Tarihî savaşlar (`js/tarih.js`, 47 meydan, MÖ 490 - 1922) çağlara göre listelenir, gerçek yer, hava, arazi ve silahla kurulur; her savaşın kaynağı `kay` alanında yazar. Sefere, altına ve günün savaşına dokunmaz. Yeni savaş dizinin sonuna eklenir (puanlar sıraya bağlıdır), `ts` yılı listedeki yerini belirler; `kit` bizim, `dkit` düşmanın kıyafetidir. Deniz savaşı ve 1922 sonrası konmaz. Dengesi `araclar/deneme/tarih.js` ile ölçülür, kazandıran plan `PL` dizisindedir. Silah bilgisi `SILAH` listesindedir.
- Askerler ve subaylar sesli cevap verir, komutan konuşmaya başlayınca susar. Sesler gerçek ve canlı olmalı, robot sesi kullanılmaz; kaydı olmayan emir cevabında kısa onay haykırılır (`araclar/ses/konusma.py`).
- Meydandaki askerler kendi aralarında da konuşur (`js/meydan.js`): canı yanan bağırır, yanındaki yardım ister, yürürken laf atılır. Birliğin yerinden duyulur, yazıya dökülmez. Komutan konuşunca hemen susar, subay cevabının altında kalır, sıklığı sınırlıdır; düşmanın sözü duyulmaz. Sözler `araclar/ses/meydan/sozler.py` içindedir ve hiçbiri bir emre benzemez.
- Oyuncu listedeki kalıpları ezberlemek zorunda değildir; halk ağzı, deyim ve argo da anlaşılır. Asker emin değilse yanlış iş yapmaz, seçenekle sorar ve cevabı öğrenir. Komutana söylenmemiş gündelik konuşma sessizce geçilir.
- Anlaşılmayan söz için "anlamadım", çağa aykırı istek için "kabul edilemez" yanıtı verilir. Düşman konuşması yalnız yazıyla.
- Kamera sözle yönetilir ("kamera yaklaş", "2. okçuya yaklaş", "herkesi görelim"); yeni emirde kuş bakışına döner. Kendiliğinden yakınlaşma yok: genel görünüm iki orduyu birden gösterir, 45 derece eğik ve 20 derecelik dar merceklidir (`kamera`); sinematik kamera seferde Ayarlar'dan açılır, başta kapalıdır; tarihî savaşlarda başta açıktır, Ayarlar'dan kapatılırsa orada da kapanır. Yakın çekim iki askerin kılıç kılıca dövüşüne iner (`ciftSec`), bomba emrinde düştüğü yere bakar.
- Savaşta ekran temiz kalır, mikrofon sağ altta küçük yuvarlak bir simgedir: konuşmalar yalnız kayda yazılır, ekranda yalnız uyarı ve sorulan sorunun cevabı kısa süre görünür. İlk dört savaşta (öğretmek için) ve mikrofonsuz oyunda mikrofonun yanında söz listesi düğmesi durur (`sozListe`, `js/oyun.js`): öğrenilen sözler dokunarak verilir. Dokunarak verilen söz gür sayılmaz, bağırmanın üstünlüğü sürer.
- Savaş boyunca hafif, epik ve özgün gerilim müziği çalar. İstenince hücum marşı ve borusu her sesin üstüne çıkar. Kuş ve böcek sesi kullanılmaz.
- Asker arada argo konuşur; Ayarlar'dan kapanır. Komutanın emre kattığı küfür emri bozmaz.
- Hücumda asker uzun ve değişik tonlarda "Hücuuum" diye bağırır. "Allah Allah" nidası kullanılmaz.
- Görüntü gerçekçi olur, oyuncak gibi durmaz (kurallar: `GORUNTU.md`). Sis hiç yok; gece, gündüz, yağmur, kar olabilir.
- Çoğunlukla roket öncesi çağlar, ileride Birinci Dünya Savaşı. Osmanlı temelli değil.
- Telefonda çalışmalı.

## Dosyalar
- `js/ulke.js` oyuncunun seçtiği ülke: ad, asker rengi, bayrak çizimi. Mavi düşmanın rengidir, hiçbir ülkenin askeri mavi giymez. Nazi simgesi kullanılmaz, Almanya kendi bayrağıyladır
- `js/emir.js` Türkçe emir çözücü, birlik adı (`birlikBul`), yanlış duyulan sözü onarma (`onar`), kamera sözü (`kameraSoz`); `js/sozluk.js` onarma sözlüğü (elle değiştirme, `araclar/deneme/sozluk.py` üretir)
- `js/beyin.js` söz beyni: listede olmayan sözü de tanıyan küçük sinir ağı (`model/beyin.bin`, internetsiz). Sıra: kurallar (`coz`), beyin (`Beyin.sec`), internetteki yapay zekâ, en son oyuncuya soru (`sualAc`). Cevap cihazda saklanır (`AY.agiz`). Yeni söz için kural yazma: `araclar/beyin/tohum.txt` dosyasına ekle, yeniden eğit (`araclar/README.md`)
- `js/sim.js` savaş motoru (barut öncesinde topun yerini mancınık tutar: `MANC`; söz olarak topçu gibi çözülür), `js/veri.js` savaşlar ve replikler, `js/oyun.js` ekranlar ve akış (`emirVer`)
- `js/sahne3d.js` sahne, kamera, efekt (savaşa özel çevre: `cevreKur`; eşli dövüş: `karsila`; askerler birbirini iter: `ayir`; kayadan dolanır: `ENG`; çarpma ve bozgun anı: `carpma`, `bozgun`); `js/asker.js` askerler (bedenler ve yürüyüş `model/tripo.*`, inmezse `model/asker.*`; yüz ifadesi `aY`, `aC` ve `YUZ_V`, baş yeri `ORDU.kafa`); yüz çekimi `yuzKam` ("askerlerin yüzünü göster"); `js/yuz.js` yakındaki askerlerin ayrıntılı başı (`model/yuz.*`), inmezse eski baş kalır; `js/doga.js` çevre; `js/son.js` son görüntü işlemleri; `js/fizik.js` bayrak kumaşı, enkaz, kuşlar; `js/iz.js` ayak izi haritası ve su dalgası; `js/uretim.js` çimen, ağaç, dağ, akış haritası (yeni modül `index.html` içindeki `M` listesine de eklenir)
- `manifest.webmanifest`, `simge/` oyunun bilgisayara ve ana ekrana kurulması. Önbellek işçisi (service worker) ekleme, iPhone'da açılışı kilitledi; `sw.js` yalnız eskisini söker. Açılış `index.html` içindeki `ACMA` ile izlenir
- `js/ses.js` mikrofon (duyma eşiği telefonda ve bilgisayarda ayrıdır; servis yanıt vermezse tarayıcının ses tanımasına geçilir), `js/muzik.js` oyun sesleri, `js/konusma.js` askerlerin sesli cevapları, `js/meydan.js` askerlerin meydandaki sözleri (`js/konusma-veri.js`, `js/meydan-veri.js`, `js/efekt2-veri.js` üretilir, elle değiştirme)
- `sunucu/` konuşmayı yazıya ve emre çeviren Cloudflare servisi (`sunucu/README.md`); aynı servis oyun sayacını ve günün savaşı sıralamasını da tutar (`sunucu/ek.js`). Oyun yalnız sayı gönderir (`Olc`, `js/oyun.js`): kimlik, ses, söz gönderilmez. Sayılar `sayac.html` sayfasında görünür
- `araclar/ses`, `araclar/model` ses ve asker dosyalarını üretir; `araclar/deneme` deneme araçları (`araclar/README.md`)
- Kurulum ya da derleme adımı yok, düz HTML ve JavaScript. three.js `lib/` içinde.
- Klasik betikler aynı genel alanı paylaşır; `sahne3d`, `asker`, `doga`, `son`, `fizik`, `uretim`, `iz`, `yuz` modüldür.

## Birleştirmeden önce
1. `node test/emir.test.js`, `node test/birlik.test.js`, `node test/itaat.test.js` ve `node test/beyin.test.js` sorunsuz bitmeli. Yeni söz eklediysen sınava da ekle.
2. `sim.js` ya da savaş sayıları değiştiyse `node test/denge.js 20` ve ilk sekiz savaş için `node araclar/deneme/erken.js 30` ile, tarihî savaşlar için `node araclar/deneme/tarih.js 20` ile dengeye bak.
3. Görüntü ya da akış değiştiyse `araclar/deneme` ile tarayıcıda dene.
4. JavaScript ya da veri değiştiyse önbellek sürümünü artır, yoksa telefonlar eskisini gösterir: `index.html` ve `js/*.js` içindeki `?v=...` sayısını her yerde aynı anda bir artır. Çakışırsa büyük olanın bir fazlasını yaz.
5. Yeni ses, model ya da doku eklersen kaynağını ve lisansını README'ye yaz. 0 A.D. dosyaları CC BY-SA 3.0'dır.

Yayın GitHub Pages üzerinden kendiliğinden olur, bir iki dakika sürer.
