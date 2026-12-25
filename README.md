# Söz Komutanda

Ordunu sesinle yönettiğin, Türkçe, tek kişilik savaş stratejisi oyunu: https://alicantekin233.github.io/soz-komutanda/

Tuşu basılı tut, emrini söyle, bırak. Ne dediğin kadar nasıl dediğin de önemli.

- `js/sim.js`: savaş motoru (ekrandan bağımsız)
- `js/emir.js`: Türkçe emir çözücü
- `js/veri.js`: savaşlar, subaylar, replikler, ordugâh olayları
- `js/ses.js`: bas-konuş kaydı ve ses tonu ölçümü
- `js/muzik.js`: kodla üretilen sesler
- `js/sahne3d.js`: three.js ile 3 boyutlu sahne (`lib/` içinde, MIT)
- `js/oyun.js`: ekranlar ve oyun akışı
- `sunucu/worker.js`: sesi yazıya çeviren ve kalıba uymayan sözleri yorumlayan Cloudflare Worker (`AI` ve `SINIR` bağlantıları)
- `test/`: `node test/emir.test.js` emir sınavı, `node test/denge.js 20` savaş dengesi
