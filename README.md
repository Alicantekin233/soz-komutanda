# Söz Komutanda

Türkçe sesli komutla oynanan, tek kişilik savaş stratejisi oyunu. Tuşu basılı tut, emrini söyle, bırak.

- `index.html`, `oyun.js`: ekran ve oyun akışı
- `sim.js`: savaş motoru
- `emir.js`: Türkçe emir çözücü
- `ses.js`: bas-konuş kaydı ve ses tonu ölçümü
- `ayar.js`: ses sunucusunun adresi
- `sunucu/worker.js`: sesi yazıya çeviren Cloudflare Worker (`AI` ve `SINIR` bağlantıları gerekir)
