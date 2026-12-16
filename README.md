# GymBr0

![PWA](https://img.shields.io/badge/PWA-Offline--First-ccff00?style=flat-square&labelColor=0d0e10)
![Version](https://img.shields.io/badge/v1.0.17-Canl%C4%B1-ccff00?style=flat-square&labelColor=0d0e10)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare%20Workers-Edge-f38020?style=flat-square&labelColor=0d0e10)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Realtime-3ecf8e?style=flat-square&labelColor=0d0e10)
![Gemini AI](https://img.shields.io/badge/Gemini%20AI-Ko%C3%A7-4285f4?style=flat-square&labelColor=0d0e10)

**Offline-first, hızlı ve rekabetçi antrenman takip uygulaması**

🔗 **Canlı Uygulama:** https://gymbr0.antrenman-app.workers.dev  
🧱 **Yığın:** Vanilla JS, Cloudflare Workers, Supabase, Gemini AI

GymBr0; ağır frontend framework'lerine ihtiyaç duymadan **Vanilla JS + PWA + Cloudflare Workers + Supabase + Gemini AI** mimarisiyle geliştirilmiş, salonda internet bağlantısı kopsa bile veri kaybı yaşatmayan modern bir spor ve antrenman günlüğüdür.

---

## Öne Çıkan Özellikler

### 1. Aktif Antrenman ve Offline-First Takip
- **Hızlı Set Girişi:** Ağırlık, tekrar, antrenman notu ve ertesi gün kas ağrısı (DOMS) takibi.
- **Arka Plan Korumalı Dinlenme Sayacı:** Zaman damgası (`restStartedAt`) tabanlı sayaç sayesinde iOS ve Android cihazlarda uygulama arka plana atılsa bile süre şaşmaz.
- **Çevrimdışı Kuyruk Mekanizması:** İnternet kesildiğinde tüm antrenman ve yürüyüş kayıtları yerel olarak saklanır; bağlantı geri geldiğinde Supabase ile otomatik eşitlenir.
- **Yürüyüş ve Koşu Kaydı:** Mesafe, tempo ve his takibi ayrı tutulur; rank puanlamasını etkilemez.

### 2. 6 Kademeli Lime Rank Sistemi ve Global Sıralama
Yalnızca ağırlık antrenmanlarını baz alan, tamamen matematiksel ve sunucu tarafında (**PostgreSQL RPC**) hileye kapalı olarak hesaplanan rekabet sistemi. Takvim günü başına yalnızca en yüksek puanlı **1 antrenman** (en az 6 geçerli set) puan getirir.

| Kademe | Rank Adı | Puan Aralığı | İkon ve Gelişim Konsepti |
| :--- | :--- | :--- | :--- |
| **Tier 1** | **Çelimsiz Lime** | `0 – 299` | Başlangıç seviyesi, ter bandı ve ince kollar |
| **Tier 2** | **Fit Lime** | `300 – 1.199` | Toparlanmış form, dambıl ve düzenli başlangıç |
| **Tier 3** | **Sağlam Lime** | `1.200 – 3.499` | Belirgin omuz ve biceps kütlesi, oturmuş istikrar |
| **Tier 4** | **Yarma Lime** | `3.500 – 7.999` | Geniş sırt, güçlü trapezler ve yüksek hacim geçmişi |
| **Tier 5** | **Giga Lime** | `8.000 – 17.999` | Keskin hatlar, ileri seviye kütle ve neon `#CCFF00` aura |
| **Tier 6** | **Tanrı Lime** | `18.000+` | Altın-limon hale, uzun soluklu ve kesintisiz demir geçmişi |

> [!NOTE]
> **Puanlama Formülü:** Seans tabanı (`20 puan`) + Set eforu (`en fazla 35 set × 1,5`) + Vücut ağırlığına oranlı göreceli hacim puanı (`tavan 45`) + Yeni tahmini 1RM PR bonusu (`+15`, idman başı en fazla 3) + Haftalık istikrar bonusu (aynı haftada 3+ farklı antrenman günü `+30`).

### 3. Online Sekmesi, Grup Sohbeti ve Gemini AI
- **Global Liderlik Tablosu:** Tüm kayıtlı kullanıcılar puanlarına göre listelenir; toplam kullanıcı sayısı üst başlıkta gösterilir.
- **Gerçek Zamanlı Gruplar:** Anlık mesajlaşma, çevrimiçi durumu (Presence), Giphy destekli GIF seçici ve antrenman özet kartı paylaşımı.
- **AI Koç ve Program Oluşturucu:** Antrenman geçmişi ile yorgunluk verilerini analiz ederek streaming (SSE) destekli kilo/tekrar önerileri ve hedefe özel programlar üretir.

---

## Uygulama İçi Görünümler

- **Aktif Antrenman Ekranı (Mobil):** Sticky üst başlıkta canlı toplam antrenman hacmi, ortalanmış set arası dinlenme süresi, çevrimdışı hazır durum göstergesi ve hızlı set/ağırlık/tekrar girişi.
- **Online Sekmesi (Mobil & Masaüstü):** Üstte kendi içinde kayan Global Lime Sıralaması ve toplam kullanıcı rozeti, altta tek dokunuşla gruba geçiş sağlayan sabit grup çubuğu.
- **Grup Sohbeti ve Üye Paneli (Masaüstü & Mobil):** Gerçek zamanlı mesaj akışı, antrenman ve yürüyüş özet kartları (not etiketleriyle), GIF çekmecesi ve canlı çevrimiçi üye listesi.

---

## Teknoloji Yığını ve Proje Yapısı

| Katman | Kullanılan Teknolojiler |
| :--- | :--- |
| **Frontend** | Vanilla JavaScript (ES6+), HTML5, CSS3, PWA (Service Worker) |
| **Edge Backend** | Cloudflare Workers (TypeScript, Static Assets) |
| **Veritabanı ve Auth** | Supabase (PostgreSQL, Row Level Security, RPC, Realtime) |
| **Yapay Zekâ ve Medya** | Google Gemini API (birincil + yedek model fallback), Giphy API |

```text
├── public/                 # Statik PWA dosyaları
│   ├── index.html          # Ana uygulama kabuğu
│   ├── style.css           # Koyu obsidyen (#0D0E10) + neon limon (#CCFF00) tema
│   ├── app.js              # Durum yönetimi, çeviriler, senkronizasyon ve ekranlar
│   ├── data-layer.js       # Supabase veri erişim katmanı
│   ├── group-chat.js       # Online liderlik tablosu ve grup sohbeti arayüzü
│   ├── lime-ranks.js       # 6 kademeli Lime Rank hesaplayıcısı ve SVG ikonları
│   └── sw.js               # Service Worker (offline önbellekleme)
├── src/                    # Cloudflare Worker (TypeScript)
│   ├── worker.ts           # Ana router
│   ├── api/                # /api/config, /api/analyze, /api/generate-program, /api/gifs
│   └── lib/                # CORS, Gemini istemcisi, rate-limit ve Supabase sunucu yardımcıları
├── supabase/schema.sql     # Tablolar, RLS politikaları, trigger ve RPC fonksiyonları
└── wrangler.jsonc          # Cloudflare Workers yapılandırması
```

---

## Kurulum ve Yayınlama

**Gereksinimler:** Node.js (v18+), Cloudflare Wrangler CLI ve bir Supabase projesi.

```bash
# 1. Depoyu klonla ve bağımlılıkları kur
git clone https://github.com/sungur41/gymbr0.git
cd gymbr0
npm install

# 2. Supabase SQL Editor üzerinden supabase/schema.sql dosyasını çalıştır

# 3. Yerel geliştirme için .dev.vars dosyasını oluştur
SUPABASE_URL=https://PROJE_ID.supabase.co
SUPABASE_ANON_KEY=supabase-anon-key
GEMINI_API_KEY=google-gemini-api-key
GIPHY_API_KEY=giphy-api-key

# 4. Sözdizimi kontrolü, yerel çalıştırma ve canlı yayın
npm run check:js
npx wrangler dev
npx wrangler deploy
```
