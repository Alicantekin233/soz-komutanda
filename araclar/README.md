# Araçlar

Oyunu çalıştırmak için gerekmez; ses, asker ve sözlük dosyalarını yeniden üretmek ve denemek içindir.

Ses ve model için 0 A.D. deposu gerekir (yalnız ses klasörü açılır, modeller git geçmişinden okunur):

```
git clone --depth 1 --filter=blob:none --sparse https://github.com/0ad/0ad
cd 0ad && git sparse-checkout set binaries/data/mods/public/audio
export OYUN_0AD=$PWD
```

## Ses (`araclar/ses` içinde)
- `python3 paket.py`: `ses/*.mp3` dosyalarını ve `js/muzik.js` içindeki dizini yeniler. Gerekenler: ffmpeg, numpy, scipy, soundfile.
- `python3 efekt2.py`: `ses/efekt2.mp3` ve `js/efekt2-veri.js` dosyalarını yazar. `WHISPER=... python3 meydan.py`: `meydan/` içindeki kayıtları (`yasli`, `genc`, `kaba`, `alayci`, `kadin`) sözlere böler, `ses/meydan.bin` ve `js/meydan-veri.js` yazar.
- `ham/`: hazır haykırışlar. `kukre.py` ve `tek.py` kükremeyi, `hucum_b.py` "Hücuuum" seslerini üretir. Bunlar için ek olarak pyworld, onnxruntime ve `tts/fahrettin/`, `tts/fettah/` altına açılmış Piper Türkçe sesleri gerekir (sherpa-onnx `tts-models` sayfası, `vits-piper-tr_TR-...-medium`).
- `SF=FluidR3_GM.sf2 python3 muzik.py`: özgün müziği (`ses/muzik.mp3`) üretir; yazdırdığı yerler `js/muzik.js` içindeki `muzik` dizinine girer.
- `python3 konusma.py`: `gercek/` içindeki uzun kayıtları sözlere böler, `ses/konus.bin` ve `js/konusma-veri.js` dosyalarını yazar. Gerekenler: numpy, ffmpeg.
- `dinle.py`: üretilen sesin anlaşılıp anlaşılmadığına bakar (sherpa-onnx whisper-base).

## Asker modelleri (`araclar/model` içinde)
`npm ci`, sonra `python3 pisir.py && python3 yaz.py`: `model/` klasörünü yeniler. Gerekenler: numpy, lxml, Pillow.

Tripo bedenleri: `tripo/ac.mjs` GLB dosyalarını `src/tripo/*.json` ve `.jpeg` olarak açar, `tripo/sade.mjs` baş ve atın üçgenini azaltır, sonra `python3 tripoyap.py` `model/tripo.*` dosyalarını, `python3 ulke.py` ülke kıyafetlerini yazar. Bedeni ortak iskelete giydiren ve yürüyüşü aktaran `tripo.py`dir. Ek gerekenler: scipy, opencv, fast-simplification.

Yakın yüzler (`model/yuz`): fotoğraf 1024 piksel, önden, düz ışıklı ve gri zeminli olmalı. Klasörün içinde sırayla `olc.py` (yüz noktaları, mediapipe ister), `bas0.py`, `yap.py` (baş, çene, göz kırpma, kaş, diş; `cik/` klasörü ister) ve `yaz.py` (`model/yuz.*`). `oniz.py` önizleme çizer. Dosyalar değişince `js/yuz.js` içindeki `V` artırılır.
`python3 ulke.py [ülke ...]`: ülke kıyafetlerini (`model/ulke-*`) yeniler. Dosyalar değişirse `js/asker.js` içindeki `V` sayısını artır.

## Denemeler (proje kökünden)
Python denemeleri playwright ister, görüntüler `cikti/` klasörüne yazılır.
- `python3 araclar/deneme/kare.py 0 20 "herkes hücum" "1,3" ad`: savaş 0'da 20 saniye geçirir, emri verir, 1. ve 3. saniyede görüntü alır. Sona `m` eklenirse telefon ekranı.
- `python3 araclar/deneme/kamera.py 0`: kamera sözlerini sırayla dener.
- `python3 araclar/deneme/rastgele.py "(0,3,6)"`: bölümleri rastgele emirlerle oynatır, `hata set()` yazmalı.
- `python3 araclar/deneme/ses_kaydi.py`: oyunun seslerini kaydeder.
- `node araclar/deneme/taktik.js 10 - hic cephe gizli`: taktiklerin savaş savaş kazanma yüzdesi. Hiç emir vermeyen kazanmamalı, tek taktik her savaşı almamalı, `ikisoz` (okçular ateş, sonra herkes saldırsın) çoğu savaşı kaybetmeli.
- `node araclar/deneme/duyma.js`: bozuk duyulmuş 200 emirde doğru anlama sayısı.
- `node araclar/deneme/kamera_soz.js`: kamera sözlerinin çözümü.
- `python3 araclar/deneme/sozluk.py`: `js/sozluk.js` dosyasını yeniler.

## Söz beyni (`beyin`)
`tohum.txt` elle yazılmış kök sözlerdir: `etiket: söz; söz`. `{fiil}` çekilir, `{-fiil}` olumsuz çekilir, `[D]` düşman, `[Y]` yön, `[P]` yer, `[B]` kendi birliğimizdir. `uret.py` bunları bir buçuk milyon cümleye çoğaltır, `ozet.js` oyundaki gibi sadeleştirir, `egit.c` ağı eğitir (bir dakikadan kısa sürer):

    cd araclar/beyin; gcc -O3 -march=native -ffast-math egit.c -o /tmp/egit -lm
    python3 uret.py 1500000 > /tmp/ham.txt && node ozet.js /tmp/ham.txt /tmp/ozet.txt && /tmp/egit /tmp/ozet.txt /tmp/b.bin 4 && gzip -9 -c /tmp/b.bin > ../../model/beyin.bin

Yeni etiket eklenirse `js/beyin.js` içindeki `K` ve `Beyin.ad` listelerine de yazılır. Gerçek başarıyı ölçmek için eğitimde kullanılmamış yeni sözlerle `test/beyin.txt` benzeri bir liste hazırla; aynı listeyi sonra tohuma eklersen sayı şişer.
