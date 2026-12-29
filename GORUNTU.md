# Görüntü kuralları

On iki görüntü tekniğinin bizim savaş oyunundaki karşılığı. Yeni bir şey çizerken bu listeye uy.

| Teknik | Bizde ne demek | Nerede |
|---|---|---|
| 1. Doğal kusur (noise) | Toprak, kumaş ve taş tek renk olmaz. Leke dünyaya sabittir, kamerayla kaymaz. | `js/doga.js`, `js/asker.js` |
| 2. Kabartma (normal map) | Taş çatlağı, zincir zırh ve kumaş kıvrımı ışığın yönüne göre kabarır. Askerde yalnız yakın çekimde açılır. | `js/doga.js`, `js/asker.js` (`yk_`) |
| 3. Pürüz (roughness) | Kuru yer mat, ıslak yer parlaktır. Yağmurda askerin üstü de ıslanır, kumaş koyulaşır. | `yag` |
| 4. Temas gölgesi (AO) | Ayak dibi, çuval arası ve siper köşesi koyudur. | `js/son.js` (`mA`) |
| 5. Yumuşak gölge | Gölge, nesnenin dibinde keskindir, uzadıkça kenarı dağılır. | `js/sahne3d.js` (en baştaki gölge parçası) |
| 6. Gerçek biçim (high poly) | Kutudan eşya yapılmaz. Top, tekerlek, makineli tüfek ve kum çuvalı yuvarlak hatlıdır. | `topG`, `tekerG`, `mitG`, `cuvalG` |
| 7. Cila (clearcoat) | Miğfer ve zırhta güneş parlaması asker döndükçe gezer. | `js/asker.js` (`cila`) |
| 8. Yansıma | Su birikintisi, bomba çukuru, buz ve nehir askeri ve alevi yansıtır. Yeni su yüzeyine `YANSIR` ver. Nehirde kıyıya yakın sığ yerde dip görünür ve dalgayla kırılır (`suMat`, `js/doga.js`). | `js/son.js`, `js/sahne3d.js` |
| 9. Hacimli sis | **Kullanılmaz.** Oyunda sis yoktur. Yerine yalnız barut dumanı ve toz çıkar, kısa sürede dağılır. | `parca` |
| 10. Hareket bulanıklığı | Hızlı kamerada görüntü, hızlı savrulan kılıçta çelik izi kalır. İz kılıcın gerçek yerinden okunur. | `js/son.js`, `js/asker.js` (`Iz`) |
| 11. Işıma (bloom) | Alevin ortası beyaz, çevresi turuncudur. Patlama ve top ateşi toprağı ve yakındaki askeri aydınlatır. | `js/son.js`, `parla_`, `isikSon` |
| 12. Film tonu (ACES) | Parlak yer patlamaz, gölgede ayrıntı kaybolmaz. | `js/son.js` |
| 13. Mercek çizgisi (anamorphic) | Ateş, patlama ve güneş parlaması yatayda ince mavi bir çizgi bırakır. Yalnız gerçekten parlak yerde çıkar. | `js/son.js` (`mS`) |

## İkinci liste: üretilen doğa ve fizik

| Teknik | Bizde ne demek | Nerede |
|---|---|---|
| 1. Sırtlı gürültü (ridged multifractal) | Meydanın çevresindeki tepeler ve uzak sıradağlar. Sırt keskin, vadi düz; güneş alan yamaç aydınlıktır. | `sirtli`, `dagKur` (`js/uretim.js`) |
| 2. Üretilen çimen | Yakında her yaprak ayrıdır, rüzgâr dalga dalga geçer, çiğnenen yerde biter. Kamera yükselince kapanır. | `Cimen` |
| 3. Uzaklık alanı (SDF) | Ev, kaya, nehir, çukur ve sipere uzaklık haritası: çimen buna göre kesilir, su taşın dibinde köpürür. | `alanKur`, `akisKur` |
| 4. Üretilen hareket | At yokuşta yatar, asker hızlanırken öne, dururken geriye yaylanır. | `a.yg` (`js/sahne3d.js`) |
| 5. Mie saçılması | Güneşin çevresi ve ufuk ışır, bulutun kenarı parlar. Sis değildir. | gök küresi, `hg` |
| 6. Kademeli gölge | Kamera alçaksa önü ayrı ve keskin bir gölge haritasıyla çizilir. | `golgeYakin`, `gun2` |
| 7. Verlet | Bayrak gerçek kumaş gibi dalgalanır, direk yürüyünce sürüklenir. | `Bayraklar` (`js/fizik.js`) |
| 8. Space colonization | Geniş yapraklı ve yanık ağaçların dalları boşluğa uzayarak üretilir. | `agacUret` |
| 9. Işık huzmesi (god rays) | Güneşe bakınca ağaç ve ev arasından ışık sızar. Göğün görünmediği yere yayılmaz. | `mG` (`js/son.js`) |
| 10. Akış haritası (flow map) | Nehir taşın ve köprü ayağının çevresinden dolanır. | `akisKur`, `suMat` |
| 11. Sürü (boids) | Kuşlar birlikte uçar, patlamadan ürker. Sesleri yoktur. | `Kuslar` |
| 12. Katı cisim | Patlamada taş, tahta, kalkan ve kılıç savrulur, yuvarlanır, durur; gülle seker. | `Enkaz`, `sacil` |

Işık dengesi: güneşli havada gök ışığı güneşin dörtte biri kadardır (`ISIK` içinde yedinci sayı, güneş gücü dördüncü). Gök ışığı yükselirse gölge silinir, asker yerden kopuk durur; açık havada 0,9'un üstüne çıkarma. Bulutlu, yağmurlu ve karlı havada gölge zaten yumuşaktır.

## Üçüncü liste: kamera, iz, su, ateş

| Kural | Bizde ne demek | Nerede |
|---|---|---|
| 1. Kamera | Genel görünüm 45 derece eğik ve 20 derecelik dar merceklidir. `KAM.d` ekrandaki büyüklüktür, gerçek uzaklık `KAM.d*KAM.or`. Yaklaşınca mercek açılır. | `kamera`, `sigdir` |
| 2. Kar | Her adım iz haritasına basılır: kar çöker, kenarı kabarır. Yağan kar izi yavaşça örter. | `Izler` (`js/iz.js`), `zemin` |
| 3. Çamur | İz suyla dolar, pürüzü düşer, göğü yansıtır. | `izK`, `zemin` |
| 4. Su | Suya basan her ayak halka yayar (dalga denklemi). Meşale ve kamp ateşi suda yansır. | `Dalga`, `atesY` |
| 5. Işıma | Meşale, kamp ateşi, yangın ve namlu alevi yere ve askere gerçek ışık verir. Büyülü kılıç yoktur. Yalnız 1'den parlak yer taşar. | `alevler`, `atesI`, `mE` (`js/son.js`) |

## Dördüncü liste: otuz beş dokunuş

Çoğu yukarıdaki kurallarda vardır. Bu listeyle eklenenler:

| Kural | Bizde ne demek | Nerede |
|---|---|---|
| Üç yönlü kaplama | Kayanın dokusu üç eksenden serilir, dik yüzde uzamaz. Üst yüz yosun tutar. | `kayaMat` |
| Zemin derinliği (paralaks) | Yakında taş ve toprak kabarık görünür. Yalnız bilgisayarda. | `zemin` |
| Temas gölgesi | Ayak, ot ve taş dibine kısa gölge düşer. | `mA` (`js/son.js`) |
| Seken ışık | Parlak yüzey komşusuna kendi renginden ışık verir. Telefonda yalnız yüksek kalitede. | `mA`, `sek` |
| Renk ayarı | Her havanın gölgesi ve ışığı ayrı renge çekilir. | `TON` (`js/sahne3d.js`) |
| Renk sapması | Ekranın kenarında çok hafif, sinematik çekimde biraz daha belirgin. | `sap` |
| Havadaki parçacıklar | Güneşte toz, sonbaharda yaprak, gecede kıvılcım. | `havaKur` |
| Kalite ayarı | Ayarlar'dan: kendiliğinden, akıcı, dengeli, en iyi. | `kaliteKur` |
| Yakın yüzler | Kameraya en yakın 6 (telefon) ya da 12 askerin başı fotoğraftan kurulu başla değişir: göz kırpar, bakar, bağırır. | `js/yuz.js`, `yuzler_` (`js/asker.js`) |
| Mimik | Ruh hali (`a.md`: acı, korku, kavga, hücum, nişan, gergin, yürüyüş, bekleme, sevinç) kaşı, ağzı, gözü ve kırışıkları değiştirir; beklerken birkaç saniyede bir küçük ifade gelir. | `HAL`, `ARA` (`js/yuz.js`), `canlandir` (`js/sahne3d.js`) |
| Başlık ve baş | Başlığın türü yüklenirken ölçülür: açık baş, ayrı şapka, yekpare miğfer, çelik miğfer. Şapka yüze göre itilmez, baş şapkanın içine sığdırılır. Yeni başlıkta her ülkeyi yakından dene. | `sapkaOtur` (`js/asker.js`) |
| Çekim geçişi | Kamera sıçrarsa son karenin görüntüsü yenisinin altında erir (`Son.erit`), sahne ikinci kez çizilmez; dönüşler yaylıdır. Yeni kamera kesmesi için ayrıca bir şey yapma. | `gecis`, `yaylan` (`js/sahne3d.js`) |

Hacimli sis ve yer sisi bilerek yoktur: oyunda sis istenmez.

Telefonda örnek, ışık ve iz sayısı azdır (`MOB`). Yeni ışık ekleme, var olanları `parla_` ile kullan: ışık sayısı değişirse oyun takılır.

## Hız kuralları
- Yük karelere eşit dağılır: iki gölge haritası sırayla, birer kare arayla çizilir. Bir kareye toplanan iş ortalama hız iyi olsa bile takılma olarak görünür.
- Yakın gölge haritasına en ayrıntılı beden değil orta beden çizilir (`Kit.golge`). Orta ayrıntılı asker sayısı `ORTA` ile sınırlıdır, aşılırsa sınır yaklaşır.
- Kalite bir kez düşerse dört dakika yükseltilmez (`ayarla`): inip çıkmak ekran tamponlarını baştan kurar ve oyunu durdurur.
- Yer yüksekliği ızgaradan okunur (`yukseklik`), itişme hesabı sabit ızgarayla yapılır (`ayir`). Yeni malzeme `isit` ile önceden derlenir.
- Görüntü değişince savaş ortasında çizilen üçgene bak: telefonda bir buçuk, bilgisayarda dört milyonu geçmesin.
