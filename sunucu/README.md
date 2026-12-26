# Konuşma servisi

`worker.js` iki iş yapar: `/duy` sesi yazıya, `/anla` yazıyı oyunun emrine çevirir. Ses ve söz saklanmaz. Yapay zekâya verilen yönerge `SISTEM` metnidir.

Oyun hangi servisi kullanacağını `ayar.js` içindeki adresten bilir. Servis yalnız `IZIN` listesindeki sitelere yanıt verir. Cloudflare'in günlük ücretsiz hakkı hesap başınadır.

## Nerede çalışıyor
Aralık 2026'dan beri oyunun kendi Cloudflare hesabında, `soz-komutanda-ses` adıyla çalışır:
`https://soz-komutanda-ses.soz-komutanda.workers.dev`

Ayarlar `wrangler.toml` içindedir: `AI` (yapay zekâ), `SINIR` (kişi başına dakikada 60 istek) ve açık workers.dev adresi. Adres tarayıcıda açılınca `{"hata":"izin yok"}` görünmesi doğrudur.

## Değiştirince
Depoya göndermek servisi **kendiliğinden güncellemez**. Her değişiklikte ikisi birden yapılır:

1. Değişikliği `main` dalına gönder.
2. Aynı `worker.js` dosyasını hesaba kur. Bunu hesap sahibinin Claude'u, Cloudflare bağlantısıyla yapar; anahtar gerekmez. Hesaba erişimi olmayan, hesap sahibine haber verir.

Yayınlamadan denetlemek için: `cd sunucu && npx wrangler@4 deploy --dry-run`

## Sorun çıkarsa
Ses anlaşılmıyorsa `ayar.js` içine eski adresi geri koy (dosyada not edili) ve önbellek sürümünü artır. Eski servis başka bir hesaptadır, buradaki değişiklikler ona yansımaz.

## GitHub'dan yayın (isteğe bağlı, şu an kapalı)
`.github/workflows/sunucu.yml`, depoda `CLOUDFLARE_ACCOUNT_ID` ve `CLOUDFLARE_API_TOKEN` gizli kayıtları varsa servisi kendisi yayınlar; yoksa atlar. Şu an kayıt kullanılmıyor. Açılacaksa anahtar yalnız GitHub'daki gizli kayda yapıştırılır; dosyaya, sohbete ya da Claude'a yazılmaz. Depoya yazabilen herkes o anahtarı dolaylı olarak kullanabilir.
