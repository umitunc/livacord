# Livacord Frontend — Implementation Plan

> **Durum:** Taslak — mentor onayı bekliyor. Fazlardaki adımlar tamamlandıkça ilgili PR'lar içinde işaretlenir.
> **Referans:** [docs/REQUIREMENTS.md](../../docs/REQUIREMENTS.md) · [AGENTS.md](../../AGENTS.md) · [frontend/AGENTS.md](../AGENTS.md) · [Backend API Reference](../../backend/docs/API_REFERENCE.md) · [docs/mockup/](../../docs/mockup/README.md)
> Bu doküman kod içermez. #7'deki faz iskeleti temel alınmış, ayrıntılar onun altına eklenmiştir.

## 1. Özet ve Hedefler

Livacord frontend'i, `iframe` kullanmadan native React bileşenleriyle çalışan Discord benzeri bir iletişim arayüzüdür. Aynı kod iki şekilde kullanılır:

- **Standalone:** Kendi adresinde, yerleşik login ekranıyla bağımsız uygulama.
- **Embedded:** Mevcut bir React uygulamasına `<WorkspaceProvider>` + `<LiveKitWorkspace>` olarak gömülen paket; host'un oturumu ve teması kullanılır.

**8 hafta sonunda frontend:**
- `docs/mockup/` altındaki 5 ekranı Dark ve Light temada `truncgil-uxigl` ile uygular.
- Ekran paylaşımını ana sahneye alır, oda değiştirmede hayalet ses/video bırakmaz.
- Derleme çıktısında (`dist/`) hiçbir LiveKit sırrı bulunmaz.
- Türkçe ve İngilizce iki dilli çalışır; dil seçimi hatırlanır, Embedded modda host'un dili kullanılır.

## 2. Fazlar ve Planlanan Adımlar

Her madde ayrı bir küçük PR'dır (hedef < 400 satır); branch adı ve önerilen commit'ler yanında yazar. Mentor onayı olmadan merge edilmez.

### Faz 0 — Proje Bootstrap & Kod Kalitesi (Sprint 1)
- [ ] `docs/implementation-plan` — Bu plan (`docs(frontend): add implementation plan`)
- [ ] `feature/frontend-bootstrap` — Vite + React 19 + TypeScript (`landing/` ile uyumlu `@domain/*`, `@application/*`, `@infrastructure/*`, `@presentation/*` alias'ları, dev port `5174`); `truncgil-uxigl`, `@livekit/components-react`, `livekit-client` kurulumu; marka token'ları ile Dark/Light tema; TR/EN metin altyapısı
  - `chore(frontend): scaffold vite react typescript app` · `feat(theme): add brand tokens with dark and light mode` · `feat(i18n): add turkish and english translations`
- [ ] `feature/frontend-constitution` — ESLint (`@typescript-eslint/naming-convention`), Prettier, dependency-cruiser katman kuralları, 300 satır sınırı, PR CI hızlı kapısı
  - `ci: add frontend fast gate workflow` · `ci: enforce frontend layer boundaries`
- **Bitti sayılır:** Uygulama açılıyor, tema ve dil değişiyor, kural ihlali CI'ı kırıyor.

### Faz 1 — Çekirdek Katmanlar & 3 Bölgeli Discord Kabuğu (Sprint 2)
- [ ] `feature/frontend-core` — `domain/` varlıkları, port'ları (`AuthAdapterPort`, `WorkspaceApiPort`, `ThemeStoragePort`, `ClipboardPort`) ve saf yardımcılar; `infrastructure/api/` istemcisi (`API_REFERENCE.md` sözleşmesine göre) ve DI konteyneri. Backend uçları hazır olana kadar `WorkspaceApiPort` ve `AuthAdapterPort`'un sahte (mock) implementasyonları kullanılır.
  - `feat(api): add http workspace api client` · `feat(di): add composition root with mock adapters`
- [x] `feature/workspace-shell` — `WorkspaceProvider` (`truncgil-uxigl` `ThemeProvider`/`ToastProvider`), sol/orta/alt 3 bölgeli yerleşim, oda listesi + public/gizli rozetleri + aktif katılımcı önizlemesi (mockup 02)
  - `feat(workspace): add three-region discord layout` · `feat(workspace): add room sidebar with visibility badges and participant previews`
- [ ] `feature/room-connection` — `<LiveKitRoom key={activeRoomId}>`, `RoomAudioRenderer`, `onDisconnected` ile kesin track/state temizliği (`FR-07`), alt medya kontrol çubuğu
  - `feat(workspace): add useRoomConnection hook` · `feat(workspace): reset state on disconnect and room switch` · `feat(controls): add media control bar` · `test(workspace): add connection cleanup tests`
- **Bitti sayılır:** Odaya bağlanılıyor; oda değiştirince eski bağlantı ve track'ler kapanıyor.

### Faz 2 — Ekran Paylaşımı Sahnesi, Yazışma, P2P & Moderasyon (Sprint 3)
- [ ] `feature/screenshare-spotlight` — `Track.Source.ScreenShare` spotlight modu (`useScreenShareSpotlight`, `ScreenShareView`) ve 2×3 katılımcı ızgarası (mockup 02, 03)
  - `feat(stage): add ScreenShare spotlight layout selector` · `test(stage): add layout selector unit tests`
- [x] `feature/chat-drawer` — Sağ yazışma çekmecesi (`ChatDrawer`), gerçek zamanlı mesajlar ve sabitlenmiş not kartları (`FR-08`)
  - `feat(chat): add chat drawer with message list` · `feat(chat): add pinned notes`
- [ ] `feature/p2p-and-moderation` — 1-1 P2P çağrı, `CreateRoomModal`, RBAC rol seçici, `roomAdmin` moderasyon menüsü (`mute`/`remove`/`lock`) ve `403 Forbidden` ekranı (mockup 03, 05)
  - `feat(p2p): start direct call from participant` · `feat(moderation): add mute remove and lock actions` · `feat(rbac): add create room modal and 403 page`
- **Bitti sayılır:** Paylaşım ana sahnede; mesajlar anlık; moderasyon ve 403 akışı mockup'larla uyumlu.

### Faz 3 — Çift Mod (Standalone & Embedded), Docker & E2E (Sprint 4)
- [ ] `feature/standalone-login` — `StandaloneAuthAdapter`, login ekranı ve F5 sonrası `GET /api/auth/me` ile oturum geri yükleme (mockup 01)
  - `feat(auth): add standalone login page`
- [ ] `feature/embedded-sdk` — `src/sdk/` dışa aktarımı (`<WorkspaceProvider>`, `<LiveKitWorkspace>`) ve örnek host uygulaması (mockup 04)
  - `feat(sdk): export WorkspaceProvider and LiveKitWorkspace` · `feat(examples): add embedded host app` · `docs: sync embedded usage example in readme`
- [ ] `chore/frontend-docker` — Multi-stage `frontend/Dockerfile` (Vite build + Nginx SPA `try_files`) ve `dist/` içinde sıfır secret doğrulaması
  - `chore(docker): add frontend nginx multi-stage image` · `ci: scan dist for livekit secrets`
- [ ] `test/e2e-browser` — Playwright çoklu kullanıcı senaryoları (TC-E2E-001…007)
  - `test(e2e): add multi-user playwright scenarios`
- **Bitti sayılır:** İki modda da çalışıyor; tüm test katmanları yeşil; `dist/` temiz.

## 3. Kapsam

| Kod | Modül | Frontend sorumluluğu | Mockup |
| :--- | :--- | :--- | :--- |
| FR-03, FR-04 | Oda listesi ve önizleme | Sol panel, public/gizli rozetleri, aktif katılımcı avatarları | 02 |
| FR-05 | Görüşme sahnesi | `<LiveKitRoom>`, `<ParticipantTile>`, `<RoomAudioRenderer>` | 02, 03 |
| FR-06 | Ekran paylaşımı spotlight | Paylaşım ana alanda, kartlar şeritte | 02 |
| FR-07 | Bağlantı temizliği | `onDisconnected`, track `stop()`, state sıfırlama | — |
| FR-08 | Yazışma çekmecesi | Mesajlar, sabitlenmiş notlar, toast | 02 |
| FR-09 | 1-1 görüşme | Tek tıkla özel arama | 03 |
| FR-10 | Çift mod | Standalone login + Embedded SDK paketi | 01, 04 |
| FR-11 | Moderasyon | Susturma/çıkarma/kilitleme menüleri, oda oluşturma modalı, 403 ekranı | 03, 05 |
| — | Dil desteği (TR/EN) | Tüm arayüz metinleri iki dilde, dil değiştirici | Tümü |

## 4. Teknoloji Seçimleri

| Alan | Seçim | Not |
| :--- | :--- | :--- |
| Çatı | React 19 + TypeScript (`strict`) + Vite | `landing/` ile aynı sürümler |
| UI kiti | `truncgil-uxigl` | **Zorunlu**; MUI/Ant/Chakra eklenmez |
| Medya | `@livekit/components-react` + `livekit-client` | Varsayılan LiveKit stilleri yerine uxigl token'ları (mentora soru 1) |
| Dil desteği | `landing/` ile aynı yaklaşım: `tr` / `en` metin dosyaları + `LocaleStoragePort` | Ek kütüphane gerekmez |
| İkonlar | `lucide-react` | uxigl'in kendi bağımlılığı, `landing/` da kullanıyor |
| Test | Vitest + React Testing Library, Playwright | Unit/bileşen + gerçek tarayıcı E2E |
| Kalite | ESLint, Prettier, dependency-cruiser | Katman sınırları CI'da |

## 5. Mimari (Clean Architecture — `landing/` ile aynı düzen)

Klasör yapısı PR #7'deki iskelete ve [frontend/AGENTS.md](../AGENTS.md) isimlendirme kurallarına göredir. **İskelete eklenmesi önerilenler** (TR/EN dil desteği ve Embedded demo için) `+` ile işaretli.

```text
frontend/
├── docs/IMPLEMENTATION_PLAN.md  (bu dosya)
├── src/
│   ├── domain/
│   │   ├── entities/            Room, Participant, ChatMessage, PinnedNote, UserSession
│   │   ├── ports/               AuthAdapterPort, WorkspaceApiPort, ThemeStoragePort, ClipboardPort,
│   │   │                        + LocaleStoragePort, + TranslationRepositoryPort
│   │   └── utils/               selectStageLayout (saf), sortRooms, canModerate
│   ├── application/
│   │   ├── useCases/            ListRooms, JoinRoom, LeaveRoom, CreateRoom, StartP2PCall,
│   │   │                        SendMessage, Moderate
│   │   └── dtos/
│   ├── infrastructure/
│   │   ├── api/                 HttpWorkspaceApi (WorkspaceApiPort; API_REFERENCE.md'ye göre)
│   │   ├── auth/                StandaloneAuthAdapter, HostAuthAdapter
│   │   ├── clipboard/           NavigatorClipboardAdapter
│   │   ├── livekit/             İstemci ayarları (yalnızca VITE_LIVEKIT_URL)
│   │   ├── storage/             BrowserThemeStorage, + BrowserLocaleStorage
│   │   ├── + i18n/              messages.tr.ts, messages.en.ts, LocalizedTranslationRepository
│   │   └── di/                  container.ts
│   ├── presentation/
│   │   ├── providers/           WorkspaceProvider (tema, dil, toast, DI context)
│   │   ├── pages/               LoginPage, WorkspacePage, ForbiddenPage (40–150 satır)
│   │   ├── components/
│   │   │   ├── common/          uxigl tabanlı ortak bileşenler
│   │   │   └── layout/          3 bölgeli Discord kabuğu
│   │   ├── features/
│   │   │   ├── workspace/       RoomSidebar, CallStage, ScreenShareView, MediaControlBar,
│   │   │   │                    useRoomConnection, useRoomList, useScreenShareSpotlight
│   │   │   ├── chat/            ChatDrawer, MessageList, PinnedNotesCard, useRoomChat
│   │   │   ├── moderation/      ModerationMenu, RoomMembersModal, RbacRoleSelector
│   │   │   └── auth/            StandaloneLoginCard, AuthGuard, useAuthSession
│   │   └── styles/              tokens, base, layout, workspace, mobile (.css)
│   └── sdk/                     WorkspaceProvider, LiveKitWorkspace dışa aktarımı
├── tests/
│   ├── unit/
│   └── e2e/
└── + examples/host-app/         Embedded mod demo uygulaması (DoD §8 gereği)
```

- `domain/` React, LiveKit SDK veya tarayıcı API'si import etmez. `selectStageLayout` gibi saf fonksiyonlar burada durur ve kolayca test edilir.
- Hiçbir dosya 300 satırı geçmez; ~220 satıra yaklaşan bileşen hemen bölünür.
- Yalnızca `VITE_LIVEKIT_URL` ve `VITE_API_BASE_URL` frontend'e girer.
- `infrastructure/api/` istekleri varsayımla değil, backend'in `API_REFERENCE.md` sözleşmesine göre yazılır.
- Bileşenlerde sabit metin yazılmaz; her metin `useTranslation()` anahtarıyla gelir. `tr` ve `en` dosyaları aynı anahtarlara sahip olmak zorundadır (tip kontrolüyle zorlanır). Backend hata mesajları da istemcide anahtar üzerinden çevrilir.

## 6. Kritik Akışlar

**Odaya katılma ve oda değiştirme (FR-07):**
1. Kullanıcı sol panelden odaya tıklar → `JoinRoom` önce `LeaveRoom` ile aktif bağlantıyı kapatır.
2. Yerel track'ler `stop()` ile serbest bırakılır, `activeToken` ve `activeRoomId` sıfırlanır.
3. Backend'den yeni token alınır (`POST /api/workspace/rooms/:slug/token`); `403` gelirse `ForbiddenPage` gösterilir.
4. `<LiveKitRoom key={activeRoomId} connect={Boolean(token)} onDisconnected={…}>` yeniden kurulur. `key` sayesinde eski oda state'i yeni odaya sızmaz.

**Ekran paylaşımı spotlight (FR-06):** `useTracks([Camera, ScreenShare])` sonucu saf `selectStageLayout` fonksiyonuna verilir → paylaşım varsa `spotlight` (paylaşım büyük, kartlar şeritte), yoksa `grid`. Birden fazla paylaşımda en son başlayan öne alınır.

**Embedded mod (FR-10):** Host uygulama kendi oturumunu `AuthAdapter` ile verir:

```tsx
<WorkspaceProvider
  livekitUrl={hostConfig.livekitUrl}
  apiBaseUrl={hostConfig.apiBaseUrl}
  authAdapter={hostAuthAdapter}
  locale="tr"
>
  <LiveKitWorkspace theme="auto" />
</WorkspaceProvider>
```

Gömülü paket host uygulamanın `.env` dosyasına güvenemeyeceği için `livekitUrl` ve `apiBaseUrl` adreslerini host'tan prop olarak alır; `VITE_*` değişkenleri yalnızca Standalone modda kullanılır. Örnek kök `README.md` ile senkron tutulur. Login ekranı, ikinci kullanıcı tablosu ve `iframe` yoktur. Demo için `frontend/examples/host-app` altında küçük bir örnek host uygulaması bulunur (iskelete ekleme önerisi).

## 7. Güvenlik

- `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` frontend'e hiç girmez; CI `dist/` içinde bu adları ve değer kalıplarını tarar.
- Mesajlar düz metin olarak render edilir; `dangerouslySetInnerHTML` yasaktır (lint kuralı).
- Gizli oda slug'ı bilinse bile arayüz backend'in `403` kararına uyar; yetki kontrolü istemcide yapılmaz.
- İki token birbirinden ayrı tutulur:
  - **LiveKit token'ı** yalnızca bellekte tutulur; odaya her girişte yeniden alınır, `localStorage`'a yazılmaz.
  - **Standalone oturumu** backend'in yazdığı `HttpOnly; SameSite=Lax` cookie'de durur; JavaScript ona erişemez. Sayfa yenilendiğinde (F5) `GET /api/auth/me` ile oturum geri yüklenir, kullanıcı login ekranına düşmez.
  - **Embedded modda** oturum host uygulamaya aittir; `AuthAdapterPort.getAccessToken()` ile istenir.

## 8. Test Stratejisi ve CI (Test Piramidi)

| Komut | Katman | İçerik | Ne zaman |
| :--- | :--- | :--- | :--- |
| `npm run test:fast` | Hızlı kapı | `tsc` + lint + unit + constitution | Her PR (CI) |
| `npm run test:constitution` | Anayasa | Katman sınırları, ≤300 satır, `strict`, yasaklı UI kütüphaneleri, `dist/` sır taraması, `iframe` yasağı | Her PR |
| `npm run test:unit` | Unit / bileşen | `selectStageLayout`, state temizliği, use case'ler, kritik bileşenler, `tr`/`en` anahtar eşitliği | Her PR |
| `npm run test:e2e:smoke` | Duman | Uygulama açılıyor, login, oda listesi | Her PR |
| `npm run test:e2e` | Playwright | İki tarayıcı oturumu, sahte medya (`--use-fake-device-for-media-stream`) | Merge öncesi |
| `npm run test:all` | Hepsi | Sırayla | Sprint sonu |

**E2E senaryoları:** TC-E2E-001 iki kullanıcı aynı public odaya katılır · TC-E2E-002 ekran paylaşımı spotlight'a geçer · TC-E2E-003 mesaj iki tarafta görünür · TC-E2E-004 oda değiştirince eski bağlantı kopar (hayalet katılımcı yok) · TC-E2E-005 gizli oda `403` ekranı · TC-E2E-006 Embedded örnek uygulamada oturum paylaşımı · TC-E2E-007 dil değiştirince arayüz metinleri değişir ve tercih hatırlanır.

## 9. Çalışma Kuralları ve Definition of Done

- Fork → `feature/…` branch → PR → takım arkadaşı + mentor review → merge. `main`'e doğrudan push yok.
- Conventional Commits, İngilizce, emir kipi; her commit tek iş ve tek başına derlenebilir (`tsc` + build yeşil).
- Commit öncesi: `git status`, `npm run lint`, `npm run test:fast`.

**PR bitti sayılır:** CI yeşil · `frontend/AGENTS.md` isimlendirme kurallarına uyuldu · yeni davranış için test var · ilgili mockup ile Dark/Light karşılaştırması PR'a ekran görüntüsüyle eklendi · yalnızca `truncgil-uxigl` kullanıldı · yeni metinler `tr` ve `en` dosyalarına eklendi · dosyalar ≤300 satır · `dist/` içinde sır yok · gerekirse README güncel.

## 10. Riskler ve Kesme Planı

| Risk | Önlem / Kesme |
| :--- | :--- |
| uxigl'de gereken bir bileşen yok | uxigl token'larıyla küçük yerel bileşen; mentora bildirilir |
| LiveKit bileşen stilleri uxigl ile çakışır | Stilsiz kullanım + uxigl token'ları |
| Ekran paylaşımı tarayıcıya göre farklı davranır | Chrome öncelikli; Firefox/Safari farkları README'de |
| Süre yetmez | Önce kesilecekler: cihaz seçici detayları → sabitlenmiş notlar → Embedded örnek uygulamanın süslemeleri |

## 11. Kapsam Dışı

Mobil uygulama (yalnızca responsive web), kayıt/yayın arayüzü, AI özet ekranları (PRD §3).

## 12. Mentora Açık Sorular

1. `@livekit/components-styles` kullanılabilir mi, yoksa video kartları da tamamen `truncgil-uxigl` ile mi giydirilmeli?
2. Embedded paket npm'e `@livacord/react` adıyla yayınlanacak mı, yoksa repo içi paket yeterli mi?
