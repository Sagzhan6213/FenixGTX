const tr=(ru,en)=>lang==="ru"?ru:en;
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
let session=null, running=false, liveHud=null;
function textOf(id,txt){$(id).textContent=txt}
function drawHudMode(){
  const {overlay,expanded}=liveHud??state.config;
  $("hudEnabled").classList.toggle("on",overlay);
  $("detail").value=expanded?"1":"0";
}
function drawSession(){
  if(!session)return;
  const s=session, pts=s.points;
  textOf("sessionTitle",tr("Последняя сессия","Last session"));
  textOf("sessionStats",pts.length?
    tr("Медиана ","Median ")+s.median.toFixed(1)+" FPS   ·   VRAM ↑ "+(s.peak/1024).toFixed(1)+" GB   ·   >100 ms × "+s.hitches:
    tr("Нет замеров","No samples"));
  textOf("sessionNotes",[pts.length?tr("Фреймтайм, мс   •   Красные точки — пики >100 мс","Frame time, ms   •   Red dots show peaks >100 ms"):"",
    s.peak_spill?tr("Текстуры в RAM ","Textures in RAM ")+(s.peak_spill/1024).toFixed(1)+" GB":"",...s.errors].filter(Boolean).join("   ·   "));
  plot($("history"),pts);
}
async function loadSession(){session=await invoke("last_session");drawSession()}
function dashboard(){
  const {config:c,hardware:h,checks:q,opti:o}=state;
  const m=q.memory;
  const labels={
    btnResetOne:["По умолчанию","Reset to default"],
    detailLabel:["Размер блока датчиков","Sensor panel size"],gameTitle:["Шестёрочка","Shesterochka"],engineLabel:["Движок","Engine"],gpuLabel:["Видеокарта","Graphics card"],presetLabel:["Профиль графики","Graphics profile"],
    changePath:["Изменить","Change"],boostLabel:["Smart Boost · снизить приоритет и сжать ОЗУ Discord/браузеров во время игры","Smart Boost · lower priority & trim RAM of Discord/browsers during play"],hudTitle:["Оверлей производительности","Performance overlay"],hudLabel:["При запуске   ·   F9 → компактный → подробный → выкл.","On launch   ·   F9 → compact → detailed → off"],
    opacityLabel:["Непрозрачность фона","Background opacity"],cornerLabel:["Угол экрана","Screen corner"],pcTitle:["Проверка ПК","PC checks"],
    copiesTitle:["Резервные копии","Save backups"],importZip:["Импорт ZIP","Import ZIP"],importFolder:["Из папки / VODKA","Folder / VODKA"],
    btnRecheckAll:["Проверить снова","Recheck"],btnCopyDiag:["Копировать диагностику","Copy diagnostics"],btnZipLogs:["Собрать отчёт (ZIP)","Create report (ZIP)"],btnZipLogsHealth:["Собрать отчёт (ZIP)","Create report (ZIP)"],
    btnOpenLogs:["Открыть папку","Open folder"],btnOpenLogsHealth:["Открыть логи","Open logs"],btnCheckUpdates:["Проверить обновления","Check updates"],
    btnInstallAllRuntimes:["↓ Установить всё","↓ Install recommended"],btnVerifyRuntimes:["Проверить файлы","Check files"],
    btnPrepareHealth:["Подготовить","Prepare"],btnChangeGameHealth:["Изменить","Change"],btnShowRuntimesHealth:["Открыть","Show"],
    btnNvProfile:["Применить профиль","Apply profile"],actPlayNormal:["С полной подготовкой шейдеров","Full shader precompile"],actOpenRoot:["Открыть папку Fenix","Open Fenix folder"],
    healthSub:["Полная предкомпиляция шейдеров перед игрой","Full shader precompilation before play"],
  };
  for(const [id,pair] of Object.entries(labels))textOf(id,tr(...pair));
  document.documentElement.lang=lang;
  document.querySelectorAll(".skew-tab").forEach(b=>{b.title=b.querySelector("span").textContent;b.setAttribute("aria-label",b.title)});
  textOf("coreVersion",c.installed_core_version||tr("Установить","Install"));
  textOf("gpuName",h.gpu_name);
  textOf("presetName",document.querySelector(".preset-card.active")?.textContent||"Custom");
  textOf("gamePath",c.game_exe||tr("Выбрать файл игры","Select game executable"));
  $("gamePath").title=c.game_exe;
  if(!running)textOf("homeStatus",$("healthHeadline").textContent);
  $("homeStatus").parentElement.classList.toggle("warning",!!q.missing.length||state.runtimes.some(r=>r.required&&!r.installed));
  textOf("homeUpdate",latestRelease&&!$("btnUpdateAll").disabled?$("btnUpdateAll").textContent:tr("Обновления","Updates")+"   ↗");
  $("boostToggle").classList.toggle("on",!!c.smart_boost);
  $("detail").replaceChildren(new Option(tr("Компактный","Compact"),"0"),new Option(tr("Подробный","Detailed"),"1"));
  drawHudMode();
  $("corner").replaceChildren(...[["tl","Слева сверху","Top left"],["tr","Справа сверху","Top right"],["bl","Слева снизу","Bottom left"],["br","Справа снизу","Bottom right"]].map(([v,r,e])=>new Option(tr(r,e),v)));
  $("corner").value=c.corner;
  $("opacity").value=c.opacity;textOf("opacityValue",c.opacity+"%");
  $("optiToggle").disabled=$("optiKey").disabled=!o;
  $("optiToggle").classList.toggle("on",!!o?.enabled);
  $("optiKey").value=o?.key||"";
  textOf("optiHint",o?tr("Клавиша меню","Menu shortcut"):tr("Добавьте свои файлы в native","Supply your own files in native")+" · dxgi.dll + OptiScaler.ini");
  const rows=[
    [!q.missing.length,q.missing.length?tr("Отсутствуют ","Missing ")+q.missing.join(", "):tr("Файлы игры","Game files")],
    [q.graphics_ok,"ttdb_graphics.ttpf · "+(q.graphics_bytes??"—")+" / 34411776 B"],
    [m.status==="ok","Commit Limit · "+(m.commit_mb/1024).toFixed(1)+" / 24 GB"+(m.commit_mb<18432?tr(" · ниже минимума 18 ГБ"," · below 18 GB minimum"):"")],
    [q.tdr_delay_secs>=10,"TdrDelay · "+q.tdr_delay_secs+" s"+(q.tdr_delay_secs<10?tr(" · рекомендуется 10 с против 0x887A0005"," · 10 s recommended against 0x887A0005"):"")],
    [h.fl12,"D3D12 FL 12_0"],[h.sm66,"Shader Model 6.6"],[h.binding>=3,"Resource Binding Tier "+h.binding+" / 3"],
    [h.tiled>=2,"Tiled Resources Tier "+h.tiled+" / 2"],[h.mesh_shaders,"Mesh Shaders"],[h.barriers,"Enhanced Barriers"],
    [h.dxr_1_1,"DXR 1.1"],[h.rebar_gpu_upload,"GPU Upload Heap"]
  ];
  if(q.nvidia_621_warning)rows.unshift([false,"NVIDIA "+q.nvidia_621_warning+tr(" · ветка 621 склонна к TDR 0x887A0005, рекомендуем 617.42"," · 621 branch is prone to TDR 0x887A0005, recommend 617.42")]);
  if(q.intel_warning)rows.unshift([false,"Intel "+q.intel_warning+tr(" · обновите BIOS для стабильной работы"," · update BIOS for stability")]);
  if(m.full)rows.push([false,tr("Для подкачки нужно свободных ГБ — ","Page file requires free GB — ")+m.full.needed_mb/1024]);
  if(m.status==="restart")rows.push([false,tr("Перезагрузите Windows","Restart Windows")]);
  $("preflight").replaceChildren(...rows.map(([ok,label])=>{const el=document.createElement("div");el.className="probe "+(ok?"ok":"");el.textContent=(ok?"✓  ":"!  ")+label;return el}));
  $("pagefile").hidden=!m.change;
  textOf("pagefile",tr("Настроить подкачку (UAC)","Configure page file (UAC)"));
  textOf("tdrBtn",q.tdr_delay_secs<10?tr("TdrDelay → 10 с (UAC)","Set TdrDelay 10 s (UAC)"):tr("Сбросить TdrDelay (UAC)","Reset TdrDelay (UAC)"));
  $("snapshots").replaceChildren(...state.snapshots.map(name=>{
    const row=document.createElement("div");row.className="list-item";
    row.textContent=name;
    const b=document.createElement("button");b.className="flat-btn";b.textContent=tr("Восстановить","Restore");
    b.onclick=()=>saveAction("restore",name);row.append(b);return row;
  }));
  if(!state.snapshots.length)textOf("snapshots",tr("После игры здесь появятся копии изменённых сохранений.","Changed saves are backed up after play."));
  $("btnPlay").firstElementChild.textContent=running?tr("В ИГРЕ","IN GAME"):tr("▶  Играть","▶  Play");
  if(!latestRelease)textOf("bottomUpdHint",tr("Проверить обновления","Check updates"));
  drawSession();
}
async function saveAction(action,source=""){
  if(action!=="backup"&&!confirm(tr("Сначала будет создана копия текущих сохранений. Продолжить?","A backup of your current saves will be created first. Continue?")))return;
  toast(await invoke("save_action",{action,source}));await refreshState();
}
function bindDashboard(){
  const win=window.__TAURI__.window.getCurrentWindow();
  $("minWin").onclick=()=>win.minimize();$("maxWin").onclick=()=>win.toggleMaximize();$("closeWin").onclick=()=>win.close();
  window.addEventListener("unhandledrejection",e=>toast(String(e.reason),"error"));
  $("homeCore").onclick=()=>switchSystemSub("runtimes");
  $("homeGpu").onclick=()=>switchSystemSub("health");
  $("homePreset").onclick=()=>{switchMainTab("settings");switchSettingsSub("graphics")};
  $("homePath").onclick=browseGameExe;
  $("homeUpdate").onclick=()=>{if($("btnUpdateAll").disabled)switchSystemSub("updates");else $("btnUpdateAll").click()};
  $("hudEnabled").onclick=()=>running?changeHud(!$("hudEnabled").classList.contains("on"),$("detail").value==="1"):setVal({key:"overlay",cfg:true},!state.config.overlay);
  $("boostToggle").onclick=()=>setVal({key:"smart_boost",cfg:true},!state.config.smart_boost);
  const setLiveHud=(visible,expanded)=>{
    if(!running)return;
    liveHud={overlay:visible,expanded};
    drawHudMode();
  };
  const changeHud=async(visible,expanded)=>{await invoke("hud_mode",{visible,expanded});setLiveHud(visible,expanded)};
  $("detail").onchange=e=>running?changeHud(true,e.target.value==="1"):setVal({key:"expanded",cfg:true},e.target.value==="1");
  $("corner").onchange=e=>setVal({key:"corner",cfg:true},e.target.value);
  $("opacity").oninput=e=>textOf("opacityValue",e.target.value+"%");
  $("opacity").onchange=e=>setVal({key:"opacity",cfg:true},Number(e.target.value));
  $("optiToggle").onclick=async()=>{await invoke("set_opti",{key:null,enabled:!state.opti.enabled});await refreshState()};
  $("optiKey").onchange=async e=>{if(e.target.value)await invoke("set_opti",{key:e.target.value,enabled:null});await refreshState()};
  $("pagefile").onclick=async()=>{
    const shown=state.checks.memory.change;
    if(!shown||!confirm(tr("Изменить файл подкачки на системном диске? Потребуется перезагрузка Windows.","Change the system drive page file? Windows restart required.")+"\n"+shown.drive+": "+shown.initial_mb+" – "+shown.max_mb+" MiB"))return;
    await invoke("fix_pagefile",{shown});await refreshState();toast(tr("Перезагрузите Windows","Restart Windows"));
  };
  $("tdrBtn").onclick=async()=>{
    const enable=state.checks.tdr_delay_secs<10;
    const msg=enable?tr("Установить GraphicsDrivers\\TdrDelay = 10 секунд? Потребуется перезагрузка Windows.","Set GraphicsDrivers\\TdrDelay = 10 seconds? Windows restart required."):tr("Сбросить GraphicsDrivers\\TdrDelay к значению Windows по умолчанию (2 с)? Потребуется перезагрузка Windows.","Reset GraphicsDrivers\\TdrDelay to Windows default (2 s)? Windows restart required.");
    if(!confirm(msg))return;
    await invoke("cmd_set_tdr_delay",{enable});await refreshState();toast(tr("Перезагрузите Windows","Restart Windows"));
  };
  for(const [id,directory] of [["importZip",false],["importFolder",true]])$(id).onclick=async()=>{
    const path=await dialogOpen(directory?{directory:true}:{filters:[{name:"ZIP",extensions:["zip"]}]});
    if(path)await saveAction("import",path);
  };
  listen("key-busy",()=>toast(tr("F9 занята другой программой","F9 is in use by another application"),"error"));
  listen("hud-switch",({payload:[visible,expanded]})=>setLiveHud(visible,expanded));
  listen("session",async({payload:p})=>{
    running=p.phase!=="end";$("btnPlay").disabled=running;
    if(!running){
      liveHud=null;
      await refreshState();await loadSession();
      if(p.error)toast(p.error,"error");else if(session.points.length)switchSystemSub("logs");
      return;
    }
    const progress=p.phase==="prepare";
    const title=progress?tr("Подготовка ","Preparing ")+p.part+"/"+p.parts+" · "+Math.floor(p.percent)+"%"+(p.eta!=null?" · ~"+p.eta+tr(" с"," s"):""):
      p.phase==="play"?tr("Игра запущена","In game"):tr("Запуск…","Starting…");
    textOf("bottomReady",title);textOf("homeStatus",title);
    $("btnPlay").firstElementChild.textContent=progress?Math.floor(p.percent)+"%":tr("Запущено","Running");
  });
  new ResizeObserver(drawSession).observe($("history"));
  switchMainTab("home");
}
