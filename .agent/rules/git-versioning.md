---
trigger: always_on
description: GymBr0 projesi için her değişiklik ve deploy sonrası otomatik sürüm etiketleme ve GitHub yedekleme kuralı
---

# Otomatik Sürüm Yedekleme Kuralı

Bu projede tamamlanan her özellik, tasarım güncellemesi veya hata düzeltmesi sonrası (Cloudflare deploy işleminin ardından) mutlaka `git status` kontrolü yap, gizli anahtar sızıntısı (`.env`, `.dev.vars`, API key/token) olmadığından emin ol, anlamlı bir Türkçe commit mesajıyla değişiklikleri kaydet, uygun bir sonraki sürüm etiketini oluştur (`v1.0.1`, `v1.0.2` vb.) ve hem `main` dalını hem de tag'leri `origin` GitHub deposuna push'la.

## Standart Adımlar
1. `git status`
2. Gizli anahtar sızıntısı kontrolü (`.env`, `.dev.vars`, `GEMINI_API_KEY`, `CLOUDFLARE_API_TOKEN` vb. dosyalarda düz metin olmadığından emin ol)
3. `git add -A`
4. `git commit -m "<anlamlı Türkçe özet>"`
5. `git tag -a vX.Y.Z -m "<sürüm özeti>"`
6. `git push origin main --tags`
