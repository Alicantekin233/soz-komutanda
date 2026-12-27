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
| 8. Yansıma | Su birikintisi, bomba çukuru, buz ve nehir askeri ve alevi yansıtır. Yeni su yüzeyine `YANSIR` ver. | `js/son.js`, `js/sahne3d.js` |
| 9. Hacimli sis | **Kullanılmaz.** Oyunda sis yoktur. Yerine yalnız barut dumanı ve toz çıkar, kısa sürede dağılır. | `parca` |
| 10. Hareket bulanıklığı | Hızlı kamerada görüntü, hızlı savrulan kılıçta çelik izi kalır. İz kılıcın gerçek yerinden okunur. | `js/son.js`, `js/asker.js` (`Iz`) |
| 11. Işıma (bloom) | Alevin ortası beyaz, çevresi turuncudur. Patlama ve top ateşi toprağı ve yakındaki askeri aydınlatır. | `js/son.js`, `parla_`, `isikSon` |
| 12. Film tonu (ACES) | Parlak yer patlamaz, gölgede ayrıntı kaybolmaz. | `js/son.js` |

Telefonda örnek, ışık ve iz sayısı azdır (`MOB`). Yeni ışık ekleme, var olanları `parla_` ile kullan: ışık sayısı değişirse oyun takılır.
