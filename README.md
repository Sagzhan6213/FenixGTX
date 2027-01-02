<p align="center">
  <img src="assets/fenix-logo.png" alt="Fenix GTX Logo" width="140" />
</p>

<h1 align="center">🔥 Fenix GTX Native & Launcher (v1.5.2)</h1>

<p align="center">
  <a href="https://t.me/fenixgtx"><img src="https://img.shields.io/badge/Telegram-@fenixgtx-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Telegram @fenixgtx" /></a>
  <a href="https://github.com/Sagzhan6213/FenixGTX/releases/latest"><img src="https://img.shields.io/github/v/release/Sagzhan6213/FenixGTX?style=for-the-badge&color=ff5c1a" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-green?style=for-the-badge" alt="GPL-3.0" />
</p>

<p align="center">
  <strong>Оптимизированный нативный PC-рендер (Intel XeSS-SR 3.0.2 + Intel XeSS-FG 1.3.1 + XeLL 1.3.2 + AMD FSR 4.1.2 / 3.1.6 + обязательная предкомпиляция шейдеров) и автообновляемый лаунчер для «Шестёрочки» на видеокартах 6 ГБ VRAM / без DXR 1.1 (GTX 1660 / 1660 SUPER / 1660 Ti / GTX 10xx и выше) — без ухудшения графики.</strong><br/>
  <em>Optimized Native PC renderer (native Intel XeSS-SR 3.0.2 + Intel XeSS-FG 1.3.1 + XeLL 1.3.2 + AMD FSR 4.1.2 / 3.1.6 + mandatory 100% pre-play shader compilation) & self-updating desktop launcher for Shesterochka on 6 GB VRAM / non-DXR 1.1 GPUs — with zero visual degradation.</em>
</p>

<p align="center">
  📢 <strong>Новости, тесты и обновления в Telegram:</strong> <a href="https://t.me/fenixgtx">https://t.me/fenixgtx</a>
</p>

---

## Лаунчер 1.5.2 и Нативный движок · Fenix GTX

- **Новое в v1.5.2:**
  - **Фикс вылета `fenix.exe+0x51d7dd4` (`0xc0000005`, `bucket_shift` в `title_faults.rs`):** защита от underflow индекса `rdx - 1 = 0xffffffff` при удалении из хэш-бакета движка, когда слот 0 уже пуст (`rdx == 0`) — элемент корректно помечается пустым на месте (`0x51d7a8a`) без падения.

- **Новое в v1.5.1 — исправление вылетов Co-Op и движка (`0xc0000005`) + оптимизации 6 ГБ VRAM и non-ReBAR:**
  - **Фикс вылета Co-Op при посадке/выходе из машины (`fenix.exe+0x7ba64d`, `darner-coop/src/hook.rs`):** в `read_entity_velocity_direct` и `get_entity_script_handle` добавлена проверка активности сущности в пулах (`vehicle_pool`/`ped_pool`/`object_pool`) и валидности слота `vtable[1]` (`IsOfType`) до вызова `fn_get_entity_velocity_inner`.
  - **Новые защиты в `DARNER_FAULT_GUARD` (`title_faults.rs`):**
    - `ped_prop` (`fenix.exe+0x4e3fa84`, `read 0x40`): безопасный возврат `0.0` при нулевом под-объекте педа после выхода из транспорта в Co-Op.
    - `seat_state` (`fenix.exe+0x13b42cf`, `read 0x9c`): корректный выход из функции обновления состояния при нулевом целевом объекте.
    - `entity_type` (`fenix.exe+0x7ba64d`): страховка от битого/короткого vtable при проверке типа сущности по хэндлу (возврат `NULL`).
  - **Оптимизации 6 ГБ VRAM и non-ReBAR (`audit/native-gtx-150`):**
    - Ограничение новых shared-куч текстур до 8 МиБ под давлением VRAM на малых картах, ограничение списков копирования и замедление низкоприоритетных загрузок текстур.
    - Объединение смежных non-ReBAR копирований, переиспользование bound target storage при layout-переходах и фильтрация `inf` коэффициентов в нативном No-RT проходе.

- **База v1.5.0 — Darner v2026.12.30.01 (`ff37fe3a`) + порты Clancy v3.1.6–v3.1.18 + FUNK 3 EngineHook:**
  - **Свежая база `TrustNo1/Darner` v2026.12.30.01 (`ff37fe3a`, +161 коммит поверх v1.4.1):**
    - **Packed Grass (PR #1386):** сжатие атрибутов травы вдвое без потери качества, ускорение проходов растительности.
    - **Многопоточная запись D3D12 (`DARNER_PC_RENDER_OFFLOAD`), фоновое освобождение ресурсов (`away.rs`), 8-клеточный цикл световых проб и 4× слоты задач движка:** меньше нагрузка на главный поток CPU и ниже статтеры при быстрой езде.
    - **Нативный апскейлер Intel XeSS-SR (`xess_scaled.rs`) + XeSS-FG 3.0 + XeLL (`xess.rs`), VRR-пейсинг с учётом лимита FPS (`lead.rs`), защита от потери ночного освещения без RT и 64 МиБ единый RT-буфер + фиксы RX 6000 (PR #1401).**
  - **CPU- и D3D12-оптимизации из Clancy v3.1.6–v3.1.18 (`ka1qux/clancy-larp`, GPL-3.0):**
    - Быстрые синхронизации и планировщик задач (`futex.rs`, `spins.rs`, `hotspots.rs`, `job_share.rs`, `queue_put.rs`, `jobs.rs`).
    - Ускорение горячих путей записи команд, root-сигнатур, трансферов и сабмита (`plan.rs`, `rootsig.rs`, `recorder.rs`, `transfer.rs`, `submit.rs`) + ускоренные декодеры текстур и XMA (`darner-formats`).
  - **Разгрузка 6 ГБ VRAM и стриминг текстур (Clancy):**
    - Умный бюджет текстур (`texture_relief.rs`), учёт драйверной памяти (`drivers_own.rs`), цельная резидентность и объединение copy-барьеров (`card.rs`), чанки снимков по 4 МиБ и асинхронное освобождение куч (`files_card.rs`), повтор при временных отказах создания пайплайнов (`pipelines.rs`).
  - **20+ защит от вылетов, зависаний и потери звука (Clancy):**
    - Защиты пулов, костей, интерьеров, машин, колёс, водных часов и перехватчик ошибок тайтла (`title_faults.rs`, `series_s_pool.rs`, `slot_pools.rs`, `phase_room.rs`, `spare_jobs.rs`, `pool_empty.rs`, `bones.rs`, `dead_ends.rs`, `child_guard.rs`, `empty_interior.rs`, `vehicle_pool.rs`, `wheel_contacts.rs`, `water_clock.rs` и др.) + авто-восстановление аудиоустройства (`darner-sound/endpoint.rs`).
  - **FUNK 3 / EngineHook (`funkyraptorzz/funk-larp`, GPL-3.0):**
    - AVX2-ускорение заполнения батч-листов, пропуск пустых очисток экранных эффектов и корректный таймаут сохранений (`enginehook_cpu.rs`).
    - Автоматический лимит **60 FPS в меню и на экранах загрузки** (`render/frames.rs`) — видеокарта не греется вхолостую на 300+ FPS и быстрее грузит сцены.
  - **Цельные провода ЛЭП и чёткие тени от проводов (`render.pack` `v8/v9`):**
    - Инкрементальное обновление `render.pack` до `v8` (AMD/Intel) / `v9` (NVIDIA / RDNA2) — перекомпилируются только изменённые шейдеры проводов и их 3 см солнечных теней.

- **Сохранены все оптимизации и фиксы v1.4.0–v1.4.1:**
  - Согласованные 9-битные lighting-тайлы солнечных теней (`ab5455fc6abb804f` — без горизонтальных чёрных полос на NVIDIA и с 160-метровыми тенями без RT).
  - Асинхронная очередь GPU-readback (`back.rs`), обход лишнего пре-тик сна Reflex в нативном режиме (`reflex.rs`), `NO_RT_SKIP` для non-DXR GPU (`light.rs` / `programs.rs`), AVX2-ускорение загрузок и констант, zero-alloc барьеры и лэйауты (`layouts.rs` / `needed.rs` / `alone.rs`).

- **Сохранены все графические и QoL-улучшения v1.3.3:**
  - **Цветовые фильтры сцены (`F1 → Lighting` и `Настройки → Графика → Цвет и свет`):** пресет **OLED** (глубокий чёрный, насыщенные цвета с защитой кожи и читаемые ночи) + **Natural Optics**, **Vice 35mm**, **Golden Coast**, **Midnight 800T**, **Editorial 400**, **Silver Action**, **Noir**, а также **Vibrance**, **Киноконтраст (S-кривая)** и **Post Sharpen (CAS-lite)**. Работает строго **до наложения HUD/UI** и до XeSS-FG / DLSS-FG (в SDR и HDR10 PQ).
  - **Приглушение консольного Bloom и бликов (`light_glow = 35%` по умолчанию):** убирает «молочный» засвет от фонарей, фар и клубов (настраивается `0%–100%` на лету в `F1`).
  - **NIS с Despeckle и 3×3 clamp (`upscaler_sharpener = nis`):** подавляет одиночные точки апскейлера и ползущее зерно в тенях (`FENIX_DESPECKLE=0..100`).
  - **Улучшенное освещение без RT (`estimate.hlsl`):** LDS-тайловый сбор света, защита от засветов у окон, 5-правильный фильтр мусорных проб, детерминированное 2×2 Bayer AO, ограничение «молочного» дыма в помещениях и быстрая подгрузка текстур (`texture_upgrades_a_frame` до `80`, `mip_bias = auto-soft`).
  - **Стабильность NVIDIA и QoL:**
    - Пауза фонового потока драйвера `D3D Background Thread` во время игры (`FENIX_BACKGROUND_REST` / `FENIX_BACKGROUND_LIMIT`, снижает фоновую нагрузку драйвера с ~1600 мс/с до 0 мс/с), опциональная сериализация `SetPipelineState`/`Present` (`FENIX_SET_IN_TURN=1` для карт с крашами `0xC0000409`/`0xC0000005` в `nvwgf2umx.dll`), проверка драйвера NVIDIA 621.xx + переключатель `TdrDelay = 10 с` (UAC) и опциональный **Smart Boost** в лаунчере.
    - Встроенный пункт **First Person** в колесе камеры и автоматический `free-aim` на клавиатуре+мыши с возвратом `aim-assist` на геймпаде (`FENIX_AIM_ASSIST=auto|on|off`).

- **Полное управление клавиатурой и мышью как в VODKA по умолчанию (`DARNER_PC_CONTROLS=darner`, `bindings.ini`):**
  - Знакомая схема 1-в-1 как в VODKA для всех режимов — пешком, машины, мотоциклы, лодки, самолёты, вертолёты и меню (`WASD`, `Shift/Ctrl`, `Space`, `Q/E`, `F`, `Tab`, `G`, `H`, `↑` телефон, `↓` радар, `Enter/Backspace` в меню, `Alt` правый стик мышью, авто-центр камеры в авто `auto`, горячие клавиши `F5/F6/F8`).
  - **Живое переназначение всех клавиш прямо в игре через `F1 → Controls`** (работает без ручного редактирования `truekeys.ini`).
  - **Самолёты и вертолёты как в VODKA** (в обоих режимах — и в VODKA, и в TrueKeys): `W/S` — тяга, `A/D` — крен, `Q/E` — рысканье (поворот хвоста), `Shift/Ctrl` — тангаж (нос вниз/вверх), `G` — шасси, `→` — VTOL.
  - При желании в **Настройки → Управление** можно переключить режим обратно на `TrueKeys (truekeys.ini)`.

- **Лимит стриминга `DARNER_STREAM_BUDGET_MB = 1500` по умолчанию:** не даёт 6 ГБ видеокартам переполнять VRAM и сливать 1+ ГБ текстур в системную ОЗУ по шине PCIe через 15–20 минут езды и в тяжёлых миссиях (при желании настраивается в **Настройки → Дополнительно → Память и драйвер**: `1200 / 1400 / 1500 / 1800 / 2000 MB / Auto`).

- **F9 в игре** переключает три состояния. Первое нажатие открывает компактный блок, второе — подробный, третье скрывает оверлей. По умолчанию при старте он скрыт. В «Настройки → Лаунчер» можно выбрать вид при запуске, угол основного монитора и непрозрачность 45–65 %. Отдельное прозрачное окно пропускает клики. Для него рекомендуется оконный режим без рамки. Лаунчер должен оставаться запущенным, при закрытии во время игры он сворачивается.
- **Показатели** берутся из `logs/*-native.log`, DXGI, системных счётчиков и NVML. Ядро пишет замеры примерно раз в 5 секунд. Итоговый FPS с FG появляется только при наличии измерения. Красные точки показывают интервалы с пиком более 100 мс. Число таких задержек в сводке — нижняя оценка, если журнал содержит только максимумы. Предупреждение RAM относится к текстурным кучам вне видеокарты. Температура доступна при поддержке NVML.
- **Система → Состояние** проверяет пять файлов игры, размер `ttdb_graphics.ttpf` для версии 1.0.2.1, возможности D3D12, микрокод Intel и лимит выделенной памяти (минимум 18 ГиБ, цель 24 ГиБ). При нехватке памяти можно подтвердить изменение подкачки системного диска через UAC. Текущие параметры сохранятся в `backups/page-file-before.txt`. Нужна перезагрузка Windows.
- **Система → Рантаймы** использует [AMD FSR SDK 2.4.0](https://github.com/GPUOpen-LibrariesAndSDKs/FidelityFX-SDK/releases/tag/v2.4.0). Версию апскейлера определяют видеокарта и драйвер. FSR 4.1.2 доступен на поддерживаемых AMD, для GTX используется 3.1.6. Для OptiScaler самостоятельно поместите `dxgi.dll` и `OptiScaler.ini` в `native/`. Лаунчер переключает расширение `.disabled` и меняет `[Menu] ShortcutKey` (Insert, Home, F8, F12). При наличии сразу двух вариантов DLL файлы остаются без изменений.
- **Сохранения** хранят до 10 автоматических ZIP в `backups/saves`. Копия создаётся при изменении данных после выхода с учётом перезапуска F1. Перед восстановлением и импортом текущие данные сохраняются отдельно. Для импорта выберите ZIP или папку сохранений, в том числе VODKA, с контейнерами `SARC0001~…`. Ограничения — 256 МиБ, 10 000 записей. Ссылки и небезопасные пути отклоняются.
- **Система → Логи** показывает последнюю сессию. «Собрать отчёт (ZIP)» сохраняет в `logs/` обезличенные показатели системы, замеры и известные ошибки. Проверьте архив и отправьте его [@fenixgtx](https://t.me/fenixgtx) самостоятельно. Автоотправки нет.
- **Обновление** с v1.2.1 и v1.2.2 идёт через прежние `fenix-launcher.exe`, `fenix-core.zip` и `SHA256SUMS.txt`. В 1.3.0 обязательны контрольные суммы. При ошибке запуска новой версии лаунчер восстанавливает предыдущий EXE. Ядро осталось прежним.

**English** — Press **F9** in game to cycle compact → detailed → hidden. Set opacity, corner and startup mode under Settings → Launcher. The transparent overlay works best in borderless windowed mode. System → Health checks files, memory and D3D12. Runtimes manages official AMD FSR 4.1.2 / 3.1.6 and your own OptiScaler. Saves keeps ten automatic backups and imports ZIPs or folders. Logs shows frame times and creates a local, sanitized ZIP for manual sharing.

## 📊 Бенчмарки «Шестёрочки»

### Нативный рендер по 5 центрам городов (v1.4.0 vs v1.3.3 — `upscaler=off`, `frame_generation=off`, ViceHook v0.38.0 ON, GTX 1660 SUPER 6 ГБ + i5-10600KF, 1080p, Series S)

| Локация (центр города) | Stock v1.3.3 (нативный) | **Fenix GTX v1.4.0 (нативный)** | Прирост | Медиана / p95 / p99 | Визуальное качество |
|---|---:|---:|---:|---:|---|
| `downtown_core` | 29.0 FPS | **32.0 FPS** | **+3.0 FPS (+10.3%)** | 31.0 / 34.0 / 36.2 мс | Без потерь + 160м тени |
| `downtown_south` *(самая тяжёлая)* | 26.9 FPS | **31.2 FPS** | **+4.3 FPS (+16.0%)** | 31.6 / 34.6 / 37.0 мс | Без потерь + чистые пробы |
| `vice_beach_ocean` | 30.6 FPS | **36.2 FPS** | **+5.6 FPS (+18.3%)** | 27.5 / 30.2 / 31.7 мс | Без потерь + 160м тени |
| `little_cuba_center` | 29.6 FPS | **33.2 FPS** | **+3.6 FPS (+12.2%)** | 29.9 / 33.5 / 35.0 мс | Без потерь + чистые тени |
| `port_gellhorn_center` | 30.9 FPS | **33.9 FPS** | **+3.0 FPS (+9.7%)** | 29.4 / 32.3 / 33.8 мс | Без потерь + 0 квадратов |
| **Среднее (5 центров городов)** | **29.4 FPS** | **33.3 FPS** *(мин. 31.2)* | **+3.9 FPS (+13.3%)** | **0.0 мс простоя GPU** | **0 падений, 0 деградации** |

### С апскейлером и генерацией кадров (`DARNER_SCENE`, GTX 1660 SUPER 6 ГБ + i5-10600KF, 1080p, Balanced, Series S)

| Конфигурация / Сцена | Нативный / Итоговый FPS | 1% Low (p99) | VRAM (из ~5.0 ГБ) | Стабильность / артефакты |
|---|---:|---:|---:|---|
| Stock Classic Darner | 15 – 20 FPS | ~10 – 13 FPS | 5 043 МБ | Упор в VRAM, мерцания/пятна |
| Тестер до v1.1.0 (GTX 1660 SUPER, переполнение VRAM) | 8.3 – 18.0 FPS | < 10 FPS | 5 362 / 5 096 МБ | Фризы **800–1 414 мс** (`making textures 534 мс`) |
| **Fenix GTX — Intel XeSS-SR 3.0.2 Balanced (FG OFF)** | **24 – 25 FPS** *(нативный)* | **22 – 24 FPS** *(41–45 мс)* | **3 234 – 3 986 МБ** | Стабильный фреймтайм, запас >1 ГБ VRAM, **0 артефактов** |
| **Fenix GTX — AMD FSR 3.1.6 Balanced (FG OFF)** | **24 – 25 FPS** *(нативный)* | **21 – 23 FPS** *(43–47 мс)* | **3 314 – 3 950 МБ** | Ровная картинка без фризов |
| **v1.2.x — Intel XeSS-SR + XeSS-FG 1.3.1 (2×) + XeLL 1.3.2** | **48 – 52 FPS** *(база 24–25)* | **40–48 мс** | **3 971 – 4 240 МБ** | **0 ошибок XeLL, 0 «Создание шейдеров», 0 артефактов** |
| **v1.2.x — Intel XeSS-SR + AMD FSR 3.1.6 FG (2×)** | **48 – 52 FPS** *(база 24–25)* | **40–48 мс** | **3 962 – 4 100 МБ** | Живое переключение `XeSS-FG ↔ FSR FG` без перезапуска |

> **Замеры статтеров и шейдеров (v1.2.1):**
> - **Нативный FPS на GTX 1660 SUPER (1080p, Balanced, Series S):** **24–25 FPS** без просадок (с генерацией 2× — **48–52 FPS**)
> - **Ошибки XeLL:** `0` (`frame_id` строго монотонный)
> - **Всплывающие окна «Создание шейдеров» в игре:** `0` (`0 written` за всю игровую сессию!)
> - **`asleep until the card was so far` (WDDM paging):** `800–1 414 мс → 2.5–5.9 мс`
> - **`making textures`:** `48–534 мс → 0.9–3.0 мс`

---

## ✨ Возможности v1.5.0

### `fenix.exe` v1.5.0 (Darner v2026.12.30.01 + Clancy CPU/VRAM/Stability + FUNK 3 EngineHook + XeSS-SR/FG + OLED & Film Filters + VODKA Controls)
- **Управление авиацией как в VODKA (`truekeys.ini` + авто-миграция):** `W/S` — тяга, `A/D` — крен, `Q/E` — рысканье, `Shift/Ctrl` — тангаж (нос вниз/вверх), `G` — шасси, `Right` — VTOL (вертикальный полёт), подсказки клавиш на экране обновлены автоматически.
- **Нативный генератор кадров Intel XeSS-FG 1.3.1 (`libxess_fg.dll`) + XeLL 1.3.2 (`libxell.dll`) без артефактов (`frame_generator = xess`)**:
  - Работает на **любых GPU с Shader Model 6.4+**, включая **GTX 1660 / 1660 SUPER / 1660 Ti** (2× AI-генерация кадров из 24–25 в ~48–52 FPS + снижение задержки ввода XeLL).
  - Живое переключение `XeSS-FG ↔ FSR 3.1 FG ↔ Off` прямо во время игры без перезапуска.
  - Чистая композиция HUD (`XEFG_SWAPCHAIN_UI_MODE_AUTO + ENABLED`, синхронный `RV_ONLY_NOW` copy на командном списке Present) — радар, текст и F9-оверлей остаются идеально чёткими без смазывания и артефактов.
  - Строгий порядок завершения SDK + автоматическая пауза NVIDIA Reflex при активном XeLL и монотонный `frame_id` (`0` ошибок XeLL).
- **Обязательная 100% предкомпиляция шейдеров ДО входа в игру (0 фризов «Создание шейдеров»)**:
  - Убрана кнопка «Играть сейчас» и пропуски по Enter/Space в обоих окнах предкомпиляции (`preload_ui` и `waiting`) — игра запускается автоматически только после 100% готовности шейдеров (при закрытии окна прогресс сохраняется).
  - Исправлен критический баг Windows `D3DSCache` с регистром пути (`d:\...` против `D:\...`), из-за которого кэш шейдеров на 1.15 ГБ не подхватывался и в игре вылезало «Создание шейдеров» — пути в лаунчере и `fenix.exe` принудительно канонизируются.
  - Обнулён допуск `LITTLE` и включён `created.bin` в проверку готовности — любые новые пайплайны докомпилируются за пару секунд до входа в игру.
- **Нативный Intel XeSS-SR 3.0.2 (`upscaler = xess`)** + **анти-фриз стек для 6 ГБ VRAM и ПК без Resizable BAR** (`set_beside(true)`, неблокирующий `CreateHeap`, ускоренный `Carrier`, пропуск 1 013 мёртвых RT-шейдеров без DXR 1.1, встроенный `usual.bin` + `drawn.bin`).

### `fenix-launcher.exe` v1.5.0 (Tauri 2 + WebView2, RU / EN)
- **Управление клавиатурой и мышью как в VODKA по умолчанию (`DARNER_PC_CONTROLS=darner`, `bindings.ini`):** автоматически применяется для всех пользователей (включая обновления поверх `v1.3.1`), с живым переназначением клавиш в `F1 → Controls` и переключателем `VODKA ↔ TrueKeys` в **Настройки → Управление**.
- **Лимит стриминга `1500 МБ` (`DARNER_STREAM_BUDGET_MB=1500`) по умолчанию для всех пользователей** + настройка в **Настройки → Дополнительно → Память и драйвер** (убирает PCIe-голодание и деградацию FPS на 6 ГБ видеокартах в длинных сессиях и миссиях).
- **Переключатели DLC (`Настройки → Игра → Дополнительный контент (DLC)`):** тумблеры **Ultimate Edition** (`9PN4LLBR8RCH`) и **Набор Vice City / Vice City Pack** (`9PLVSSH8849X`), передаваемые в `fenix.exe` через `DARNER_OWNED` (как в VODKA, с сохранением настроек F1-меню).
- **Единое обновление в 1 клик (`↓ Обновить до vX.Y.Z`)**: одна кнопка сама обновляет и `fenix.exe` (+ `drawn.bin`), и недостающие DLL Intel XeSS 3.0.2, и сам `fenix-launcher.exe` с проверкой SHA-256 и автоперезапуском.
- **Выбор генератора кадров `XeSS-FG` (Intel XeSS-FG 1.3 + XeLL)** в пресете `Balanced` и настройках графики, автоматическая проверка всех 3 DLL (`libxess.dll`, `libxess_fg.dll`, `libxell.dll`).
- **Кнопка Telegram-канала [`@fenixgtx`](https://t.me/fenixgtx)** в верхней панели и разделе «Помощь».
- **Обязательная предкомпиляция без кнопки обхода** + канонизация пути запуска (защита кэша `D3DSCache`).
- **Менеджер рантаймов с проверкой SHA-256** (Intel XeSS 3.0.2 SDK, AMD FSR 4.1.2 / 3.1.6, D3D12 1.620.2, SDL3 3.4.20, DLSS) и автообновление с GitHub Releases.

---

## 🚀 Быстрый старт / Quick Start

1. Скачай **`fenix-launcher.exe`** из [последнего релиза](https://github.com/Sagzhan6213/FenixGTX/releases/latest) и положи в чистую папку на SSD без кириллицы (например, `D:\Games\FenixGTX\`).
2. Запусти **`fenix-launcher.exe`** (подписывайся на [**Telegram @fenixgtx**](https://t.me/fenixgtx) за новостями и сборками!).
3. На вкладке **СИСТЕМА / SYSTEM** нажми **«Установить всё»** — лаунчер скачает `fenix-core.zip` (`fenix.exe` + `drawn.bin`), **Intel XeSS 3.0.2** (`libxess.dll`, `libxess_fg.dll`, `libxell.dll`), **AMD FSR 4.1.2 / 3.1.6**, **D3D12 1.620.2** и **SDL3** с проверкой SHA-256.
4. Укажи путь к `game_scarlett_master.exe`.
5. **Обязательно для NVIDIA:** нажми один раз **«NVIDIA Driver Profile (2048 MiB)»** (с запросом UAC) — это увеличит кэш шейдеров драйвера с 256 МиБ до 2048 МиБ и уберёт фоновую перекомпиляцию!
6. На вкладке **НАСТРОЙКИ / SETTINGS** выбери пресет **Balanced** (**Intel XeSS Balanced + XeSS-FG 2× + XeLL**) или настрой вручную — и жми **`▶ PLAY`**!
7. При первом запуске дождись **100%** в окне подготовки шейдеров — игра запустится автоматически, а во время игры не будет ни одного фриза «Создание шейдеров».

---

## 🔨 Сборка из исходников / Build from Source

- **Лаунчер:**
  ```powershell
  cd launcher\src-tauri
  cargo test
  cargo build --release
  ```
- **Ядро `fenix.exe`:** применить патч `patches/fenix-native.patch` поверх `TrustNo1/Darner` (`ff37fe3a`), положить `assets/fenix.ico` в `apps/darner/darner.ico` и запустить `build-native.bat` с `DARNER_BUILD=v1.5.0`, `DARNER_BUILD_ID=v1.5.0`, `DARNER_NATIVE_LIST=...`, `DARNER_NATIVE_USUAL=...`.

## 📜 Лицензия / License

**GNU General Public License v3.0 or later (GPL-3.0-or-later)**. См. [LICENSE](LICENSE) и [CREDITS-FenixGTX.txt](CREDITS-FenixGTX.txt).  
Никакие файлы игры не распространяются в этом репозитории и релизах.
