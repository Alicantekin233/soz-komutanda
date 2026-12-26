# Konuşma servisi

`worker.js` iki iş yapar: `/duy` sesi yazıya, `/anla` yazıyı oyunun emrine çevirir. Ses ve söz saklanmaz. Yapay zekâya verilen yönerge `SISTEM` metnidir.

Oyun hangi servisi kullanacağını `ayar.js` içindeki adresten bilir. Servis yalnız `IZIN` listesindeki sitelere yanıt verir. Cloudflare'in günlük ücretsiz hakkı hesap başınadır.

## Yayın
`main` dalında bu klasör değişince `.github/workflows/sunucu.yml` servisi yayınlar. Bunun için depoda Settings > Secrets and variables > Actions altında iki gizli kayıt gerekir:

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN` ("Edit Cloudflare Workers" şablonuyla, yalnız o hesap için)

Kayıtlar yoksa yayın atlanır, oyun eski servisle çalışmayı sürdürür.

**Yalnız bu oyun için açılmış bir Cloudflare hesabı kullanın.** Anahtar, hesaptaki bütün Worker'ları değiştirebilir ve depoya yazabilen herkes onu dolaylı olarak kullanabilir. Anahtarı dosyaya, sohbete ya da Claude'a yazmayın; yalnız GitHub'daki gizli kayda yapıştırın.

Yeni hesapta ilk yayından sonra servisin yeni adresini `ayar.js` içine yazın.

Yayınlamadan denetlemek için: `cd sunucu && npx wrangler@4 deploy --dry-run`
