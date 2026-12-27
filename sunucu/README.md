# Konuşma servisi

`worker.js` iki iş yapar: `/duy` sesi yazıya, `/anla` yazıyı oyunun emrine çevirir. Ses ve söz saklanmaz. Yapay zekâya verilen yönerge `SISTEM` metnidir.

`ek.js` üç küçük iş daha yapar, hepsi `soz-komutanda` adlı D1 veritabanına yazar (`sema.sql`):
- `/say`: oyunun gönderdiği olayları sayar (açılış, hangi savaş başladı, kazanıldı, yenildi). `/sayac` son 30 günü döndürür; oyundaki `sayac.html` bunu gösterir.
- `/skor`: günün savaşı sıralaması. Ülke, lakap, puan ve o güne özel rastgele bir işaret tutulur; on günden eskisi silinir.
- Yapay zekâ bütçesi: bir `/anla` sorusu yaklaşık 40, bir ses çözme yaklaşık 3 nöron harcar; günlük ücretsiz hak 10.000 nörondur. `/anla` günde `ANLA_BUTCE` nöronu geçince "dolu" döner, kalan hak ses çözmeye kalır. Harcama tahminidir.

Kişiyi tanıtan hiçbir şey (ad, adres, ses, söylenen söz) saklanmaz. `ek.js` denemesi: `node --experimental-sqlite sunucu/dene.mjs`

Oyun hangi servisi kullanacağını `ayar.js` içindeki adresten bilir. Servis yalnız `IZIN` listesindeki sitelere yanıt verir. Cloudflare'in günlük ücretsiz hakkı hesap başınadır.

## Nerede çalışıyor
Aralık 2026'dan beri oyunun kendi Cloudflare hesabında, `soz-komutanda-ses` adıyla çalışır:
`https://soz-komutanda-ses.soz-komutanda.workers.dev`

Ayarlar `wrangler.toml` içindedir: `AI` (yapay zekâ), `SINIR` (kişi başına dakikada 60 istek), `DB` (D1 veritabanı) ve açık workers.dev adresi. Adres tarayıcıda açılınca `{"hata":"izin yok"}` görünmesi doğrudur.

## Değiştirince
Depoya göndermek servisi **kendiliğinden güncellemez**. Her değişiklikte ikisi birden yapılır:

1. Değişikliği `main` dalına gönder.
2. Aynı `worker.js` ve `ek.js` dosyalarını, üç bağlantıyla (`AI`, `SINIR`, `DB`) hesaba kur. Bunu hesap sahibinin Claude'u, Cloudflare bağlantısıyla yapar; anahtar gerekmez. Hesaba erişimi olmayan, hesap sahibine haber verir.

Yayınlamadan denetlemek için: `cd sunucu && npx wrangler@4 deploy --dry-run`

## Sorun çıkarsa
Ses anlaşılmıyorsa `ayar.js` içine eski adresi geri koy (dosyada not edili) ve önbellek sürümünü artır. Eski servis başka bir hesaptadır, buradaki değişiklikler ona yansımaz.

## GitHub'dan yayın (isteğe bağlı, şu an kapalı)
`.github/workflows/sunucu.yml`, depoda `CLOUDFLARE_ACCOUNT_ID` ve `CLOUDFLARE_API_TOKEN` gizli kayıtları varsa servisi kendisi yayınlar; yoksa atlar. Şu an kayıt kullanılmıyor. Açılacaksa anahtar yalnız GitHub'daki gizli kayda yapıştırılır; dosyaya, sohbete ya da Claude'a yazılmaz. Depoya yazabilen herkes o anahtarı dolaylı olarak kullanabilir.
