# Söz Komutanda

Ordunu sesinle yönettiğin, Türkçe, tek kişilik savaş stratejisi oyunu: https://alicantekin233.github.io/soz-komutanda/

Mikrofonu bir kez aç, emirlerini söyle; susturana kadar dinler. Ne dediğin kadar nasıl dediğin de önemli.

- `js/sim.js`: savaş motoru (ekrandan bağımsız)
- `js/emir.js`: Türkçe emir çözücü
- `js/veri.js`: savaşlar, subaylar, replikler, ordugâh olayları
- `js/ses.js`: açık mikrofon, sözün başını ve sonunu bulma ve ses tonu ölçümü
- `js/meydan.js`: askerlerin meydanda kendi aralarındaki sözleri
- `js/konusma.js`: askerlerin sesli cevapları (`ses/konus.bin`, `js/konusma-veri.js`)
- `js/muzik.js`: kodla üretilen sesler
- `js/sahne3d.js`: three.js ile 3 boyutlu sahne (`lib/` içinde, MIT)
- `js/oyun.js`: ekranlar ve oyun akışı
- `sunucu/`: sesi yazıya ve emre çeviren Cloudflare servisi
- `araclar/`: ses, model ve sözlük üretimi ile deneme araçları
- Geliştirme kuralları: `CLAUDE.md`
- `test/`: `node test/emir.test.js` emir sınavı, `node test/denge.js 20` savaş dengesi

## Görsel kaynaklar
- Ağaç, ot, eğrelti, orman zemini ve çakıl: Poly Haven “Pine Forest” (CC0 1.0). Görüntü atlasları bu modellerden üretildi.
- `zemin-ot`, `zemin-kuru`, `duman` dokuları: Babylon.js Assets (https://github.com/BabylonJS/Assets), CC BY 4.0. Boyutları ve sıkıştırmaları değiştirildi.

## Ses kaynakları
- `ses/efekt.mp3`, `ses/ortam.mp3`, `ses/davul.mp3`: 0 A.D. oyununun ses kayıtları, Wildfire Games ve katkıcıları (https://play0ad.com), CC BY-SA 3.0. Kesildi, seviyeleri eşitlendi ve birleştirildi; bu dosyalar da aynı lisansla paylaşılır.
- `ses/efekt2.mp3`: ikinci efekt paketi (yaralı haykırışları, toprağa ve kalkana saplanan ok, mancınık, ateş, at), 0 A.D., CC BY-SA 3.0, `araclar/ses/efekt2.py`.
- `ses/nida.mp3`: 0 A.D. insan sesi kayıtlarından kurulmuş kalabalık kükremesi, CC BY-SA 3.0. “Hücum” haykırışları Piper Türkçe seslerinden (fahrettin ve fettah, veri kümesi CC0) üretildi.
- `ses/muzik.mp3`: oyunun özgün müziği, `araclar/ses/muzik.py` ile FluidR3 GM ses bankasından (MIT lisansı, Frank Wen) üretildi.
- `ses/konus.bin`, `araclar/ses/gercek/`: asker cevapları (Demir, Boran, Yaver Can, Elif) [ElevenLabs](https://elevenlabs.io) ile üretildi (ücretsiz plan: ticari kullanım yok, kaynak gösterilir). `araclar/ses/konusma.py` ile bölünür.
- `ses/meydan.bin`, `araclar/ses/meydan/*.mp3`: askerlerin meydandaki sözleri, ElevenLabs (eleven_v4, ücretli Starter planı) ile üretildi. `araclar/ses/meydan.py` ile bölünür.
- `araclar/ses/ham/`: aynı kaynaklardan ara kayıtlar, aynı lisans.

## Asker modelleri
- `model/asker.bin`, `model/asker-*.webp`: 0 A.D. oyununun insan, at, fil, zırh ve silah modelleri ile hareketleri, Wildfire Games ve katkıcıları (https://play0ad.com), CC BY-SA 3.0. Birleştirildi, sadeleştirildi, tek doku atlasına toplandı; bu dosyalar da aynı lisansla paylaşılır. Tüfek, şako ve miğferler bu projede çizildi.
- `model/tripo.bin`, `model/tripo-*.webp`, `araclar/model/tripo/*.glb`: zırhlı er, pullu zırhlı er, okçu, tüfekli ve siper eri bedenleri, bağıran baş, savaş atı ile yürüyüş ve koşu hareketleri Tripo (https://www.tripo3d.ai) ile proje sahibinin hesabında üretildi. Ellerindeki silah ve kalkanlar 0 A.D. modelleridir, CC BY-SA 3.0; birleştirilmiş dosyalar da aynı lisansla paylaşılır.
- `model/yuz.bin`, `model/yuz-*.webp`, `araclar/model/yuz/*.jpg`: yakın çekim yüzleri. Dört yüz de yapay zekâyla üretildi, gerçek kişi değildir (OpenAI gpt-image, ElevenLabs hesabı üzerinden); yüz noktaları MediaPipe (Apache-2.0) ile bulundu, kafatası yukarıdaki Tripo başıdır
- `simge/*.png`: oyunun simgesi, `araclar/simge/simge.py` ile bu projede çizildi.
- `model/ulke-*.bin`, `model/ulke-*.webp`: ülke kıyafetleri, 0 A.D. modellerinden ve yukarıdaki Tripo bedenlerinden, CC BY-SA 3.0. Börk, sivri miğfer, kalpak, üç köşeli şapka gibi başlıklar ve bayraklar bu projede çizildi.
