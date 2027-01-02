# Livacord Code Review Kültürü ve İnceleme Rehberi

Bu rehber, **Livacord** deposunda çalışan tüm geliştiriciler, mentorlar ve otomatik inceleme ajanları için ortak code review kültürünü tanımlar. Teknik kaliteyi korurken geliştiricileri **motive eden, öğreten ve ekip ruhunu büyüten** bir inceleme standardı hedefliyoruz.

Bağlayıcı teknik kurallar: [AGENTS.md](../AGENTS.md) · Katkı süreci: [CONTRIBUTING.md](../CONTRIBUTING.md)

---

## 1. İletişim İlkeleri (Mentor Üslubu)

1. **İsimle Hitap Et:** İncelemeye her zaman PR sahibinin gerçek/profil adıyla başla (*"Eline sağlık Faruk"*, *"Harikasın Utku"*).
2. **Emeği Gör ve Takdir Et:** Teknik notlara geçmeden önce özellikle iyi düşünülmüş kararları (mimari temizlik, test kapsamı, güvenlik detayı, UI özeni) somut biçimde öv.
3. **Yapıcı ve Geliştirici Dil Kullan:** Yargılayıcı veya robotik ifadeler (*"Yanlış"*, *"Bunu değiştir"*) yerine yol gösterici ifadeler (*"Şu şekilde yaparsak daha dayanıklı olur"*, *"Bir sonraki PR'da şunu da eklersek süper olur"*) kullan.
4. **Sıcak Üslup, Net Teknik Standart:** Destekleyici olmak teknik titizlikten ödün vermek değildir. Bloklayıcı sorunları net ve nazik biçimde işaret et; somut çözüm önerisi ekle.

---

## 2. Standart Yorum Etiketleri

| Etiket | Anlamı | Merge Etkisi |
| :--- | :--- | :--- |
| `🎉 [praise]` | Örnek davranış, temiz mimari veya güçlü test | Olumlu geri bildirim |
| `💡 [suggestion]` | Geleceğe yönelik iyileştirme veya optimizasyon fikri | Merge engellemez |
| `🟢 [nit]` | Küçük isimlendirme, yorum veya format detayı | Merge engellemez |
| `🟡 [important]` | Önemli ama küçük düzeltmeyle hızla çözülecek konu | Tercihen düzeltilir |
| `🔴 [blocking]` | Güvenlik, mimari ihlal, kırılan test veya kural çiğneme | **Merge engeller** |

---

## 3. Teknik İnceleme Kontrol Listesi

Her PR incelenirken şu maddeler kontrol edilir:

- [ ] **Clean Architecture & SOLID:** Bağımlılık yönü dıştan içe mi? (`presentation → application → domain ← infrastructure`)
- [ ] **300 Satır Kuralı:** Değişen/eklenen kaynak ve stil dosyaları (`.ts`, `.tsx`, `.css`, `.js`, `.jsx`) **≤ 300 satır** mı?
- [ ] **UI Standartları:** `iframe` yasağına uyulmuş mu? Yalnızca `truncgil-uxigl` kullanılmış mı?
- [ ] **Güvenlik & Sırlar:** `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` veya herhangi bir token frontend derlemesine (`dist/`) sızıyor mu? Gizli odalarda yetkisiz erişim **HTTP 403** dönüyor mu?
- [ ] **Test & Doğrulama:** `tsc` tip kontrolü, birim/entegrasyon testleri (`≥ %80` hedef) ve build yeşil mi?
- [ ] **Semantic Atomic Commits:** Commit mesajları Conventional Commits formatında mı?
- [ ] **Issue Bağlantısı:** PR açıklamasında `Closes #<issue-no>` yer alıyor mu?

---

## 4. Onay ve Otomatik Merge Politikası

- **`🔴 [blocking]` yoksa:** PR sahibine teşekkür edip **Approve** edilir ve `main` dalına `--merge` ile birleştirilir (atomik commit tarihçesi korunur).
- **`🔴 [blocking]` varsa:** Merge edilmez; `Request changes` ile her bloklayıcı madde somut dosya/satır ve çözüm önerisiyle paylaşılır, düzeltme sonrası yeniden incelenir.
- **Günlük Otomasyon:** Açık PR'lar her gün `09:00` (`Europe/Istanbul`) saatinde otomatik olarak taranır, yukarıdaki kurallara göre yorumlanır ve sorunsuz PR'lar birleştirilir.
