# GymBr0 — Kalıcı Proje Kuralları

## Sürüm Kontrolü ve Otomatik GitHub Yedekleme Kuralı

Bu projede tamamlanan her özellik, tasarım güncellemesi veya hata düzeltmesi sonrası (Cloudflare deploy işleminin ardından) mutlaka `git status` kontrolü yap, gizli anahtar sızıntısı (`.env`, `.dev.vars`, API key/token) olmadığından emin ol, anlamlı bir Türkçe commit mesajıyla değişiklikleri kaydet, uygun bir sonraki sürüm etiketini oluştur (`v1.0.1`, `v1.0.2` vb.) ve hem `main` dalını hem de tag'leri `origin` GitHub deposuna push'la.

### Her Görev Sonrası Kontrol Listesi
1. `git status` ile yalnızca hedeflenen dosyaların değiştiğini ve gizli anahtar / geçici dosya (`.env`, `.dev.vars`, `.wrangler/`, `node_modules/`) sızıntısı olmadığını doğrula.
2. `git add -A` ve anlamlı Türkçe mesajla `git commit -m "..."` çalıştır.
3. Son etiketi (`git describe --tags --abbrev=0`) kontrol edip bir sonraki semantik sürüm etiketini oluştur: `git tag -a vX.Y.Z -m "..."`.
4. Hem `main` dalını hem de etiketleri gönder: `git push origin main --tags`.
