// pagina.ts — trilingual conveyor-belt control room (EN default, PT, ES).
// Every UI string comes from DICIONARIOS; all three languages share the
// exact same key set (enforced by tests/i18n.test.ts). Preference is
// saved in localStorage; English is the default with no saved choice.
// Hero interaction: the production line itself — stations along a moving
// belt; clicking a station filters the order cards, and the belt can be
// paused. Industrial green + safety-yellow hazard stripes on dark steel.

export const DICIONARIOS = {
  en: {
    title: "Industrial Production Manager",
    subtitle: "Organize production orders and indicators: OEE, scrap, throughput, downtime and the bottleneck line, from your shift numbers.",
    belt: "Production line · local only",
    pause: "Pause belt", resume: "Resume belt",
    allStages: "All stages",
    orders: "Production orders",
    lines: "Lines",
    summary: "Shift summary",
    weightedOee: "Weighted OEE",
    scrapRate: "Scrap rate",
    goodUnits: "Good units",
    throughput: "Throughput (good/h)",
    activeAlerts: "Active alerts",
    alerts: "Alerts",
    noAlerts: "No alerts for these orders.",
    oee: "OEE",
    availability: "Availability",
    performance: "Performance",
    quality: "Quality",
    scrap: "Scrap",
    attainment: "Plan attainment",
    bottleneck: "Bottleneck line",
    bestOrder: "Best order",
    worstOrder: "Worst order",
    recommendations: "Recommended next steps",
    loadDemo: "Reload demo orders",
    analyzeTitle: "Evaluate your own order",
    analyzeHint: "Type the shift numbers you recorded; nothing leaves this machine.",
    fProduct: "Product", fLine: "Line", fStage: "Stage",
    fPlannedMin: "Planned minutes", fDowntime: "Downtime minutes",
    fIdealRate: "Ideal rate (units/hour)", fTotal: "Total units",
    fGood: "Good units", fPlannedUnits: "Planned good units",
    analyze: "Evaluate order",
    result: "Result",
    error: "Could not evaluate. Check the values and try again.",
    loading: "Loading demo orders…",
    stage_queued: "Queued", stage_setup: "Setup", stage_running: "Running",
    stage_quality: "Quality", stage_done: "Done", stage_blocked: "Blocked",
    band_excellent: "Excellent", band_good: "Good", band_watch: "Watch", band_critical: "Critical",
    alert_low_oee: "Low OEE", alert_scrap: "Scrap", alert_downtime: "Downtime",
    alert_behind_plan: "Behind plan", alert_blocked: "Blocked",
    sev_critical: "Critical", sev_high: "High", sev_medium: "Medium", sev_low: "Low",
    rec_critical: "Handle critical alerts first.",
    rec_unblock: "Unblock the blocked orders — they hold the whole line.",
    rec_scrap: "Investigate the scrap causes on the worst orders.",
    rec_downtime: "Attack the main downtime causes (setup, breakdowns, waiting).",
    rec_bottleneck: "Focus improvement on the bottleneck line first.",
    rec_plan: "Recover plan attainment: overtime, resequencing or a revised target.",
    rec_routine: "Keep routine monitoring of the indicators.",
    limits: "Honest limits: this control room only reasons over shift numbers you provide. It connects to no machine, PLC, sensor or MES, and does not replace production engineering judgment or shop-floor safety procedures. The demo orders are fictional.",
    footer: "ARA 1225 · runs only on 127.0.0.1 · no account, no telemetry, no external network.",
    score: "score",
    ordersWord: "orders",
  },
  pt: {
    title: "Gestor de Produção Industrial",
    subtitle: "Organize ordens e indicadores de produção: OEE, refugo, throughput, paradas e a linha gargalo, a partir dos números do seu turno.",
    belt: "Linha de produção · só local",
    pause: "Pausar esteira", resume: "Retomar esteira",
    allStages: "Todas as etapas",
    orders: "Ordens de produção",
    lines: "Linhas",
    summary: "Resumo do turno",
    weightedOee: "OEE ponderado",
    scrapRate: "Taxa de refugo",
    goodUnits: "Unidades boas",
    throughput: "Throughput (boas/h)",
    activeAlerts: "Alertas ativos",
    alerts: "Alertas",
    noAlerts: "Nenhum alerta para estas ordens.",
    oee: "OEE",
    availability: "Disponibilidade",
    performance: "Desempenho",
    quality: "Qualidade",
    scrap: "Refugo",
    attainment: "Atingimento do plano",
    bottleneck: "Linha gargalo",
    bestOrder: "Melhor ordem",
    worstOrder: "Pior ordem",
    recommendations: "Próximos passos recomendados",
    loadDemo: "Recarregar ordens da demo",
    analyzeTitle: "Avalie sua própria ordem",
    analyzeHint: "Digite os números do turno que você registrou; nada sai desta máquina.",
    fProduct: "Produto", fLine: "Linha", fStage: "Etapa",
    fPlannedMin: "Minutos planejados", fDowntime: "Minutos de parada",
    fIdealRate: "Taxa ideal (unidades/hora)", fTotal: "Unidades totais",
    fGood: "Unidades boas", fPlannedUnits: "Unidades boas planejadas",
    analyze: "Avaliar ordem",
    result: "Resultado",
    error: "Não foi possível avaliar. Confira os valores e tente de novo.",
    loading: "Carregando ordens da demo…",
    stage_queued: "Na fila", stage_setup: "Setup", stage_running: "Produzindo",
    stage_quality: "Qualidade", stage_done: "Concluída", stage_blocked: "Bloqueada",
    band_excellent: "Excelente", band_good: "Boa", band_watch: "Atenção", band_critical: "Crítica",
    alert_low_oee: "OEE baixo", alert_scrap: "Refugo", alert_downtime: "Parada",
    alert_behind_plan: "Atrasada no plano", alert_blocked: "Bloqueada",
    sev_critical: "Crítico", sev_high: "Alto", sev_medium: "Médio", sev_low: "Baixo",
    rec_critical: "Trate os alertas críticos primeiro.",
    rec_unblock: "Desbloqueie as ordens bloqueadas — elas seguram a linha inteira.",
    rec_scrap: "Investigue as causas de refugo nas piores ordens.",
    rec_downtime: "Ataque as principais causas de parada (setup, quebras, espera).",
    rec_bottleneck: "Concentre a melhoria primeiro na linha gargalo.",
    rec_plan: "Recupere o atingimento do plano: hora extra, resequenciamento ou meta revisada.",
    rec_routine: "Mantenha o monitoramento de rotina dos indicadores.",
    limits: "Limites honestos: esta sala de controle só raciocina sobre os números de turno que você fornece. Não se conecta a máquina, CLP, sensor nem MES, e não substitui o julgamento da engenharia de produção nem os procedimentos de segurança do chão de fábrica. As ordens da demo são fictícias.",
    footer: "ARA 1225 · roda só em 127.0.0.1 · sem conta, sem telemetria, sem rede externa.",
    score: "pontos",
    ordersWord: "ordens",
  },
  es: {
    title: "Gestor de Producción Industrial",
    subtitle: "Organiza órdenes e indicadores de producción: OEE, desecho, throughput, paradas y la línea cuello de botella, desde los números de tu turno.",
    belt: "Línea de producción · solo local",
    pause: "Pausar cinta", resume: "Reanudar cinta",
    allStages: "Todas las etapas",
    orders: "Órdenes de producción",
    lines: "Líneas",
    summary: "Resumen del turno",
    weightedOee: "OEE ponderado",
    scrapRate: "Tasa de desecho",
    goodUnits: "Unidades buenas",
    throughput: "Throughput (buenas/h)",
    activeAlerts: "Alertas activas",
    alerts: "Alertas",
    noAlerts: "Sin alertas para estas órdenes.",
    oee: "OEE",
    availability: "Disponibilidad",
    performance: "Rendimiento",
    quality: "Calidad",
    scrap: "Desecho",
    attainment: "Cumplimiento del plan",
    bottleneck: "Línea cuello de botella",
    bestOrder: "Mejor orden",
    worstOrder: "Peor orden",
    recommendations: "Próximos pasos recomendados",
    loadDemo: "Recargar órdenes de la demo",
    analyzeTitle: "Evalúa tu propia orden",
    analyzeHint: "Escribe los números del turno que registraste; nada sale de esta máquina.",
    fProduct: "Producto", fLine: "Línea", fStage: "Etapa",
    fPlannedMin: "Minutos planificados", fDowntime: "Minutos de parada",
    fIdealRate: "Tasa ideal (unidades/hora)", fTotal: "Unidades totales",
    fGood: "Unidades buenas", fPlannedUnits: "Unidades buenas planificadas",
    analyze: "Evaluar orden",
    result: "Resultado",
    error: "No se pudo evaluar. Revisa los valores e inténtalo de nuevo.",
    loading: "Cargando órdenes de la demo…",
    stage_queued: "En cola", stage_setup: "Setup", stage_running: "Produciendo",
    stage_quality: "Calidad", stage_done: "Terminada", stage_blocked: "Bloqueada",
    band_excellent: "Excelente", band_good: "Buena", band_watch: "Atención", band_critical: "Crítica",
    alert_low_oee: "OEE bajo", alert_scrap: "Desecho", alert_downtime: "Parada",
    alert_behind_plan: "Atrasada en el plan", alert_blocked: "Bloqueada",
    sev_critical: "Crítico", sev_high: "Alto", sev_medium: "Medio", sev_low: "Bajo",
    rec_critical: "Atiende primero las alertas críticas.",
    rec_unblock: "Desbloquea las órdenes bloqueadas: detienen toda la línea.",
    rec_scrap: "Investiga las causas de desecho en las peores órdenes.",
    rec_downtime: "Ataca las principales causas de parada (setup, averías, esperas).",
    rec_bottleneck: "Concentra la mejora primero en la línea cuello de botella.",
    rec_plan: "Recupera el cumplimiento del plan: horas extra, resecuenciación o meta revisada.",
    rec_routine: "Mantén el monitoreo de rutina de los indicadores.",
    limits: "Límites honestos: esta sala de control solo razona sobre los números de turno que tú proporcionas. No se conecta a ninguna máquina, PLC, sensor ni MES, y no reemplaza el criterio de ingeniería de producción ni los procedimientos de seguridad de la planta. Las órdenes de la demo son ficticias.",
    footer: "ARA 1225 · funciona solo en 127.0.0.1 · sin cuenta, sin telemetría, sin red externa.",
    score: "puntos",
    ordersWord: "órdenes",
  },
} as const;

export type Idioma = keyof typeof DICIONARIOS;

export function paginaHtml(): string {
  const i18nJson = JSON.stringify(DICIONARIOS).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 1225 · Industrial Production Manager</title>
<style>
:root{--bg:#060f0a;--panel:rgba(16,34,24,.74);--panel2:rgba(22,46,32,.62);--line:#24513a;--green:#22c55e;--green2:#4ade80;--lime:#a3e635;--yellow:#facc15;--text:#e7f6ec;--muted:#93b8a1;--orange:#fb923c;--red:#f87171;--steel:#9fb3a8}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(900px 500px at 88% -10%,#123524 0,transparent 60%),radial-gradient(700px 420px at -10% 34%,#0c2417 0,transparent 55%),var(--bg);color:var(--text);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:22px 18px 40px}
header{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end;justify-content:space-between}
.brand{min-width:min(100%,340px);flex:1}
h1{margin:0;font-size:clamp(27px,5vw,42px);letter-spacing:-.02em}h1 .n{color:var(--green2)}
.sub{color:var(--muted);max-width:640px;margin:6px 0 0;line-height:1.45}
.hazard{height:10px;border-radius:5px;margin:14px 0 0;background:repeating-linear-gradient(45deg,var(--yellow) 0 16px,#132015 16px 32px);opacity:.85}
.pill{display:inline-block;margin-top:12px;padding:4px 12px;border:1px solid var(--line);border-radius:999px;color:var(--green2);font-size:12.5px;background:var(--panel)}
.langs{display:flex;gap:6px;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:5px}
.langs button{border:0;background:transparent;color:var(--muted);padding:7px 16px;border-radius:999px;font-weight:700;cursor:pointer;font-size:14px}
.langs button.on{background:var(--green);color:#04150a}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:14px;margin:22px 0}
.stat{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:16px 18px;backdrop-filter:blur(8px)}
.stat .v{font-size:36px;font-weight:800;color:var(--green2);line-height:1;overflow-wrap:anywhere}
.stat .k{color:var(--muted);font-size:13px;margin-top:6px}
h2{font-size:20px;margin:26px 0 12px}
/* the conveyor: stations over a moving roller belt */
.line-wrap{background:linear-gradient(180deg,rgba(22,46,32,.55),rgba(10,24,16,.8));border:1px solid var(--line);border-radius:22px;padding:18px 16px 14px;overflow:hidden}
.stations{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between}
.station{flex:1 1 120px;min-width:min(100%,120px);background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:12px 10px 26px;text-align:center;cursor:pointer;color:var(--text);position:relative;font:inherit}
.station:hover{border-color:var(--green)}
.station.on{border-color:var(--green2);box-shadow:0 0 0 1px var(--green2),0 0 22px rgba(74,222,128,.25)}
.station .arch{width:44px;height:30px;margin:0 auto 8px;border:3px solid var(--green);border-bottom:0;border-radius:22px 22px 0 0;position:relative}
.station .arch:after{content:"";position:absolute;left:50%;top:8px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:var(--green2);box-shadow:0 0 12px var(--green2)}
.station.blocked .arch{border-color:var(--red)}.station.blocked .arch:after{background:var(--red);box-shadow:0 0 12px var(--red)}
.station .sn{font-weight:750;font-size:14.5px;overflow-wrap:anywhere}
.station .sc{color:var(--muted);font-size:12.5px;margin-top:2px}
.station .cnt{position:absolute;top:8px;right:10px;background:var(--green);color:#04150a;font-weight:800;font-size:12px;border-radius:999px;min-width:22px;padding:2px 6px}
.station.blocked .cnt{background:var(--red);color:#1a0505}
.belt{margin-top:16px;height:54px;border-radius:14px;border:1px solid #1d3a2a;position:relative;overflow:hidden;background:repeating-linear-gradient(90deg,#122a1c 0 46px,#0b1e13 46px 92px);background-size:92px 100%;animation:beltmove 1.6s linear infinite}
.belt.paused{animation-play-state:paused}
@keyframes beltmove{from{background-position:0 0}to{background-position:92px 0}}
.belt:before{content:"";position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1px;background:rgba(74,222,128,.35)}
.crate{position:absolute;top:9px;transform:translateX(-50%);background:linear-gradient(160deg,#1d4d2e,#123524);border:1.5px solid var(--green);border-radius:9px;padding:5px 9px;font-size:11.5px;font-weight:800;color:#dcfce7;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.45)}
.crate.blocked{border-color:var(--red);color:#fecaca}
.crate.done{border-color:var(--lime)}
.belt-tools{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;align-items:center}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,255px),1fr));gap:14px}
.card{background:linear-gradient(160deg,var(--panel2),var(--panel));border:1px solid var(--line);border-radius:20px;padding:16px;position:relative;overflow:hidden}
.card:before{content:"";position:absolute;inset:0 auto 0 0;width:5px;background:var(--green)}
.card.watch:before{background:var(--yellow)}.card.critical:before{background:var(--red)}.card.excellent:before{background:var(--green2)}
.card .id{color:var(--green2);font-weight:800;font-size:12px;letter-spacing:.1em}
.card .name{font-size:18px;font-weight:750;margin:2px 0 4px;overflow-wrap:anywhere}
.card .meta{color:var(--muted);font-size:13px;margin-bottom:8px}
.big{font-size:42px;font-weight:850;line-height:1}.big small{font-size:14px;color:var(--muted)}
.badge{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid var(--line);margin-left:8px;vertical-align:middle}
.b-excellent{color:var(--green2)}.b-good{color:var(--green)}.b-watch{color:var(--yellow)}.b-critical{color:var(--red)}
.meter{height:8px;border-radius:99px;background:#0c2114;margin:6px 0 4px;overflow:hidden}
.meter i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#15803d,var(--green2))}
.meter.scrap i{background:linear-gradient(90deg,#b45309,var(--orange),var(--red))}
.rows{color:var(--muted);font-size:13.5px;line-height:1.6;margin-top:8px}
.rows b{color:var(--text);float:right}
.factor{margin-top:7px}.factor .fl{display:flex;justify-content:space-between;font-size:12.5px;color:var(--muted)}
.factor .fl b{color:var(--text)}
.alerts{display:flex;flex-direction:column;gap:9px}
.alert{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;background:var(--panel);border:1px solid var(--line);border-left:5px solid var(--yellow);border-radius:14px;padding:11px 15px}
.alert.critical{border-left-color:var(--red)}.alert.high{border-left-color:var(--orange)}
.alert .sev{font-weight:800}.alert .det{color:var(--muted);font-size:12.5px;overflow-wrap:anywhere}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:18px}
form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:12px}
label{font-size:13px;color:var(--muted);display:flex;flex-direction:column;gap:5px}
input,select{background:#08170e;border:1px solid var(--line);border-radius:12px;color:var(--text);padding:10px 12px;font-size:15px;width:100%}
.btn{background:var(--green);color:#04150a;border:0;border-radius:999px;padding:11px 22px;font-weight:800;cursor:pointer;font-size:15px}
.btn.ghost{background:transparent;color:var(--green2);border:1px solid #15803d}
#result{margin-top:14px;white-space:pre-wrap;line-height:1.55}
.muted{color:var(--muted)}footer{margin-top:30px;color:var(--muted);font-size:13px;line-height:1.6}
ul.rec{margin:8px 0;padding-left:20px;line-height:1.6}
.line-row{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;padding:10px 0;border-bottom:1px solid #173626}
.line-row:last-child{border-bottom:0}
.line-row .ln{font-weight:850;font-size:20px;color:var(--green2);min-width:44px}
.line-row .lv{font-size:22px;font-weight:800}
</style>
</head>
<body>
<div class="wrap">
<header>
  <div class="brand">
    <h1><span class="n">ARA 1225</span> · <span data-i18n="title"></span></h1>
    <p class="sub" data-i18n="subtitle"></p>
    <div class="hazard" aria-hidden="true"></div>
    <span class="pill" data-i18n="belt"></span>
  </div>
  <nav class="langs" aria-label="Language">
    <button type="button" data-lang="en">EN</button>
    <button type="button" data-lang="pt">PT</button>
    <button type="button" data-lang="es">ES</button>
  </nav>
</header>

<section class="stats" id="stats"></section>

<div class="line-wrap">
  <div class="stations" id="stations"></div>
  <div class="belt" id="belt" aria-hidden="true"></div>
  <div class="belt-tools">
    <button class="btn ghost" id="pause" type="button"></button>
    <button class="btn ghost" id="show-all" type="button" data-i18n="allStages"></button>
  </div>
</div>

<h2 data-i18n="orders"></h2>
<div class="grid" id="grid"><p class="muted" data-i18n="loading"></p></div>
<p><button class="btn ghost" id="reload" type="button" data-i18n="loadDemo"></button></p>

<h2 data-i18n="lines"></h2>
<div class="panel" id="lines"></div>

<h2 data-i18n="alerts"></h2>
<div class="alerts" id="alerts"></div>

<h2 data-i18n="summary"></h2>
<div class="panel" id="summary"></div>

<h2 data-i18n="analyzeTitle"></h2>
<div class="panel">
  <p class="muted" data-i18n="analyzeHint"></p>
  <form id="form">
    <label><span data-i18n="fProduct"></span><input id="f-product" value="Gear housing"></label>
    <label><span data-i18n="fLine"></span><input id="f-line" value="L1"></label>
    <label><span data-i18n="fStage"></span><select id="f-stage"></select></label>
    <label><span data-i18n="fPlannedMin"></span><input id="f-planned-min" type="number" step="any" value="480"></label>
    <label><span data-i18n="fDowntime"></span><input id="f-downtime" type="number" step="any" value="35"></label>
    <label><span data-i18n="fIdealRate"></span><input id="f-ideal" type="number" step="any" value="120"></label>
    <label><span data-i18n="fTotal"></span><input id="f-total" type="number" step="any" value="860"></label>
    <label><span data-i18n="fGood"></span><input id="f-good" type="number" step="any" value="828"></label>
    <label><span data-i18n="fPlannedUnits"></span><input id="f-planned-units" type="number" step="any" value="900"></label>
    <label><span>&nbsp;</span><button class="btn" type="submit" data-i18n="analyze"></button></label>
  </form>
  <div id="result" aria-live="polite"></div>
</div>

<footer><p data-i18n="limits"></p><p data-i18n="footer"></p></footer>
</div>
<script id="i18n-data" type="application/json">${i18nJson}</script>
<script>
var I18N = JSON.parse(document.getElementById("i18n-data").textContent);
var lang = localStorage.getItem("ara1225-lang") || "en";
if (!I18N[lang]) lang = "en";
var demo = null;
var filterStage = null;
var beltPaused = false;
var STAGES = ["queued", "setup", "running", "quality", "done", "blocked"];
function t(k){ return I18N[lang][k] || k; }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
var REC = {"critical-alerts-first":"rec_critical","unblock-blocked-orders":"rec_unblock","investigate-scrap":"rec_scrap","attack-downtime-causes":"rec_downtime","focus-bottleneck-line":"rec_bottleneck","recover-plan-attainment":"rec_plan","keep-routine-monitoring":"rec_routine"};
function factor(label, v){
  return '<div class="factor"><div class="fl"><span>' + label + '</span><b>' + v + '%</b></div>' +
    '<div class="meter"><i style="width:' + Math.min(100, v) + '%"></i></div></div>';
}
function render(){
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.title = "ARA 1225 · " + t("title");
  document.querySelectorAll("[data-i18n]").forEach(function(el){ el.textContent = t(el.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-lang]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-lang") === lang); });
  document.getElementById("pause").textContent = beltPaused ? t("resume") : t("pause");
  var sel = document.getElementById("f-stage");
  var current = sel.value || "running";
  sel.innerHTML = STAGES.map(function(s){ return '<option value="' + s + '">' + t("stage_" + s) + '</option>'; }).join("");
  sel.value = current;
  if (!demo) return;
  var s = demo.summary;
  document.getElementById("stats").innerHTML =
    stat(s.weightedOeePct + "%", t("weightedOee")) +
    stat(s.overallScrapRatePct + "%", t("scrapRate")) +
    stat(s.totalGoodUnits, t("goodUnits")) +
    stat(s.totalThroughputPerHour, t("throughput")) +
    stat(demo.alerts.length, t("activeAlerts"));
  document.getElementById("stations").innerHTML = STAGES.map(function(st){
    return '<button type="button" class="station ' + st + (filterStage === st ? " on" : "") + '" data-stage="' + st + '">' +
      '<span class="cnt">' + s.stages[st] + '</span><div class="arch"></div>' +
      '<div class="sn">' + t("stage_" + st) + '</div>' +
      '<div class="sc">' + s.stages[st] + " " + t("ordersWord") + '</div></button>';
  }).join("");
  document.querySelectorAll("[data-stage]").forEach(function(b){
    b.addEventListener("click", function(){
      var st = b.getAttribute("data-stage");
      filterStage = filterStage === st ? null : st;
      render();
    });
  });
  document.getElementById("belt").innerHTML = demo.orders.map(function(o, i){
    var pos = 6 + (i * 88) / Math.max(1, demo.orders.length - 1);
    return '<span class="crate ' + o.stage + '" style="left:' + pos + '%">' + esc(o.id) + " · " + o.oeePct + '%</span>';
  }).join("");
  var shown = filterStage ? demo.orders.filter(function(o){ return o.stage === filterStage; }) : demo.orders;
  document.getElementById("grid").innerHTML = shown.map(function(o){
    return '<article class="card ' + o.band + '"><div class="id">' + esc(o.id) + " · " + esc(o.line) + '</div>' +
      '<div class="name">' + esc(o.product) + '</div>' +
      '<div class="meta">' + t("stage_" + o.stage) + '</div>' +
      '<div class="big">' + o.oeePct + '%<small> ' + t("oee") + '</small><span class="badge b-' + o.band + '">' + t("band_" + o.band) + '</span></div>' +
      factor(t("availability"), o.availabilityPct) +
      factor(t("performance"), o.performancePct) +
      factor(t("quality"), o.qualityPct) +
      '<div class="rows">' + t("scrap") + ' <b>' + o.scrapUnits + " (" + o.scrapRatePct + '%)</b><br>' +
      t("throughput") + ' <b>' + o.throughputPerHour + '</b>' +
      (o.attainmentPct === null ? "" : '<br>' + t("attainment") + ' <b>' + o.attainmentPct + '%</b>') +
      '</div></article>';
  }).join("");
  document.getElementById("lines").innerHTML = s.lines.map(function(l){
    return '<div class="line-row"><span class="ln">' + esc(l.line) + '</span>' +
      '<span class="lv">' + l.oeePct + '%</span><span class="muted">' + t("oee") + '</span>' +
      '<span>' + l.orderCount + " " + t("ordersWord") + '</span>' +
      '<span class="muted">' + t("goodUnits") + ' <b style="color:var(--text)">' + l.goodUnits + '</b></span>' +
      '<span class="muted">' + t("scrap") + ' <b style="color:var(--text)">' + l.scrapUnits + " (" + l.scrapRatePct + '%)</b></span>' +
      '<span class="muted">' + t("throughput") + ' <b style="color:var(--text)">' + l.throughputPerHour + '</b></span></div>';
  }).join("");
  document.getElementById("alerts").innerHTML = demo.alerts.length ? demo.alerts.map(function(a){
    return '<div class="alert ' + a.severity + '"><span class="sev">' + t("sev_" + a.severity) + '</span><b>' + esc(a.orderId) + " · " + t("alert_" + a.type.replace(/-/g, "_")) + '</b><span>' + a.score + " " + t("score") + '</span><span class="det">' + esc(a.detail) + '</span></div>';
  }).join("") : '<p class="muted">' + t("noAlerts") + '</p>';
  document.getElementById("summary").innerHTML =
    '<div class="rows" style="font-size:15px">' + t("bottleneck") + ' <b>' + esc(s.bottleneckLine) + '</b><br>' +
    t("bestOrder") + ' <b>' + esc(s.bestOrderId) + '</b><br>' +
    t("worstOrder") + ' <b>' + esc(s.worstOrderId) + '</b></div>' +
    '<h3>' + t("recommendations") + '</h3><ul class="rec">' +
    s.recommendations.map(function(r){ return '<li>' + t(REC[r] || r) + '</li>'; }).join("") + '</ul>';
}
function stat(v, k){ return '<div class="stat"><div class="v">' + v + '</div><div class="k">' + k + '</div></div>'; }
function loadDemo(){
  fetch("/api/demo").then(function(r){ return r.json(); }).then(function(d){ demo = d; render(); })
    .catch(function(){ document.getElementById("grid").innerHTML = '<p class="muted">' + t("error") + '</p>'; });
}
document.querySelectorAll("[data-lang]").forEach(function(b){
  b.addEventListener("click", function(){ lang = b.getAttribute("data-lang"); localStorage.setItem("ara1225-lang", lang); render(); });
});
document.getElementById("reload").addEventListener("click", loadDemo);
document.getElementById("show-all").addEventListener("click", function(){ filterStage = null; render(); });
document.getElementById("pause").addEventListener("click", function(){
  beltPaused = !beltPaused;
  document.getElementById("belt").classList.toggle("paused", beltPaused);
  render();
});
document.getElementById("form").addEventListener("submit", function(ev){
  ev.preventDefault();
  var num = function(id){ return parseFloat(document.getElementById(id).value); };
  var order = { id: "OP-X", product: document.getElementById("f-product").value,
    line: document.getElementById("f-line").value, stage: document.getElementById("f-stage").value,
    plannedMinutes: num("f-planned-min"), downtimeMinutes: num("f-downtime"),
    idealRatePerHour: num("f-ideal"), totalUnits: num("f-total"),
    goodUnits: num("f-good"), plannedUnits: num("f-planned-units") };
  fetch("/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ orders: [order] }) })
    .then(function(r){ return r.json().then(function(d){ if (!r.ok) throw new Error(d.error || "error"); return d; }); })
    .then(function(d){
      var o = d.orders[0];
      var lines = [t("result") + ": " + o.product + " (" + o.line + " · " + t("stage_" + o.stage) + ")",
        t("oee") + ": " + o.oeePct + "% (" + t("band_" + o.band) + ")",
        t("availability") + ": " + o.availabilityPct + "% · " + t("performance") + ": " + o.performancePct + "% · " + t("quality") + ": " + o.qualityPct + "%",
        t("scrap") + ": " + o.scrapUnits + " (" + o.scrapRatePct + "%) · " + t("throughput") + ": " + o.throughputPerHour];
      if (o.attainmentPct !== null) lines.push(t("attainment") + ": " + o.attainmentPct + "%");
      if (d.alerts.length) d.alerts.forEach(function(a){ lines.push(t("sev_" + a.severity) + " · " + t("alert_" + a.type.replace(/-/g, "_")) + " · " + a.score + " " + t("score")); });
      else lines.push(t("noAlerts"));
      document.getElementById("result").textContent = lines.join("\\n");
    })
    .catch(function(){ document.getElementById("result").textContent = t("error"); });
});
render(); loadDemo();
</script>
</body>
</html>
`;
}
