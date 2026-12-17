// producao.ts — core of ARA 1225 Industrial Production Manager
// (Gestor de Produção Industrial). Pure, deterministic, offline.
// Organizes production orders and computes industrial indicators from
// numbers the user supplies: availability, performance and quality
// (the three OEE factors), OEE itself, scrap rate, throughput,
// plan attainment, stage pipeline counts, per-line aggregates with
// the bottleneck line, alerts and recommendations.
// It connects to no machine, PLC, sensor or MES: it only reasons
// over the shift numbers it is given.

export type Etapa = "queued" | "setup" | "running" | "quality" | "done" | "blocked";
export type Severidade = "critical" | "high" | "medium" | "low";
export type TipoAlerta = "low-oee" | "scrap" | "downtime" | "behind-plan" | "blocked";
export type Faixa = "excellent" | "good" | "watch" | "critical";

export const ETAPAS: Etapa[] = ["queued", "setup", "running", "quality", "done", "blocked"];

export interface OrdemEntrada {
  id: string;
  product: string;
  line: string;
  stage: Etapa;
  plannedMinutes: number; // scheduled production time for the shift/order
  downtimeMinutes: number; // unplanned stops inside plannedMinutes
  idealRatePerHour: number; // nameplate / ideal cycle rate, units per hour
  totalUnits: number; // units produced (good + scrap)
  goodUnits: number; // units that passed quality
  plannedUnits?: number; // target good units for the order/shift
}

export interface Alerta {
  orderId: string;
  type: TipoAlerta;
  severity: Severidade;
  score: number; // 0..100, higher = worse
  detail: string; // stable machine-readable detail code + numbers
}

export interface OrdemAnalisada {
  id: string;
  product: string;
  line: string;
  stage: Etapa;
  runtimeMinutes: number;
  availabilityPct: number; // runtime / planned
  performancePct: number; // actual rate / ideal rate, capped at 100 for OEE
  performanceRawPct: number; // uncapped (flags a wrong ideal rate)
  qualityPct: number; // good / total
  oeePct: number; // availability × performance × quality
  band: Faixa;
  scrapUnits: number;
  scrapRatePct: number;
  throughputPerHour: number; // good units per runtime hour
  attainmentPct: number | null; // good / plannedUnits
  alerts: Alerta[];
}

export interface LinhaResumo {
  line: string;
  orderCount: number;
  goodUnits: number;
  scrapUnits: number;
  scrapRatePct: number;
  oeePct: number; // planned-minutes-weighted mean of order OEE
  throughputPerHour: number; // good units per runtime hour, summed
}

export interface Resumo {
  referenceDate: string;
  orderCount: number;
  lineCount: number;
  totalGoodUnits: number;
  totalScrapUnits: number;
  overallScrapRatePct: number;
  weightedOeePct: number; // weighted by planned minutes
  meanAvailabilityPct: number;
  meanPerformancePct: number;
  meanQualityPct: number;
  totalThroughputPerHour: number;
  stages: Record<Etapa, number>;
  bands: Record<Faixa, number>;
  alertCounts: Record<Severidade, number>;
  lines: LinhaResumo[];
  bottleneckLine: string | null; // lowest-OEE line
  bestOrderId: string | null;
  worstOrderId: string | null;
  recommendations: string[];
}

export interface Analise {
  orders: OrdemAnalisada[];
  alerts: Alerta[]; // all alerts, most severe first
  summary: Resumo;
}

export class ErroProducao extends Error {}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const round2 = (v: number) => Math.round(v * 100) / 100;

function numero(v: unknown, campo: string, id: string): number {
  if (typeof v !== "number" || !Number.isFinite(v)) {
    throw new ErroProducao(`order ${id}: field "${campo}" must be a finite number`);
  }
  return v;
}

export function validarOrdem(raw: unknown, indice = 0): OrdemEntrada {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new ErroProducao(`order at index ${indice} must be an object`);
  }
  const p = raw as Record<string, unknown>;
  const id = typeof p.id === "string" && p.id.trim() ? p.id.trim() : `OP${indice + 1}`;
  const product = typeof p.product === "string" && p.product.trim() ? p.product.trim() : id;
  const line = typeof p.line === "string" && p.line.trim() ? p.line.trim() : "L1";
  const stageRaw = typeof p.stage === "string" ? p.stage.trim().toLowerCase() : "running";
  if (!ETAPAS.includes(stageRaw as Etapa)) {
    throw new ErroProducao(`order ${id}: stage must be one of ${ETAPAS.join(", ")}`);
  }
  const plannedMinutes = numero(p.plannedMinutes, "plannedMinutes", id);
  const downtimeMinutes = p.downtimeMinutes === undefined ? 0 : numero(p.downtimeMinutes, "downtimeMinutes", id);
  const idealRatePerHour = numero(p.idealRatePerHour, "idealRatePerHour", id);
  const totalUnits = numero(p.totalUnits, "totalUnits", id);
  const goodUnits = numero(p.goodUnits, "goodUnits", id);
  const plannedUnits = p.plannedUnits === undefined ? undefined : numero(p.plannedUnits, "plannedUnits", id);
  if (plannedMinutes <= 0) throw new ErroProducao(`order ${id}: plannedMinutes must be > 0`);
  if (downtimeMinutes < 0 || downtimeMinutes > plannedMinutes)
    throw new ErroProducao(`order ${id}: downtimeMinutes must be 0..plannedMinutes`);
  if (idealRatePerHour <= 0) throw new ErroProducao(`order ${id}: idealRatePerHour must be > 0`);
  if (totalUnits < 0 || goodUnits < 0) throw new ErroProducao(`order ${id}: unit counts must be >= 0`);
  if (goodUnits > totalUnits) throw new ErroProducao(`order ${id}: goodUnits cannot exceed totalUnits`);
  if (plannedUnits !== undefined && plannedUnits <= 0)
    throw new ErroProducao(`order ${id}: plannedUnits must be > 0`);
  return {
    id, product, line, stage: stageRaw as Etapa,
    plannedMinutes, downtimeMinutes, idealRatePerHour,
    totalUnits, goodUnits, plannedUnits,
  };
}

/** The three OEE factors (as fractions 0..1) plus derived indicators. */
export function indicadores(o: OrdemEntrada) {
  const runtimeMinutes = o.plannedMinutes - o.downtimeMinutes;
  const availability = runtimeMinutes / o.plannedMinutes;
  const idealUnits = o.idealRatePerHour * (runtimeMinutes / 60);
  const performanceRaw = idealUnits > 0 ? o.totalUnits / idealUnits : 0;
  const performance = clamp(performanceRaw, 0, 1);
  const quality = o.totalUnits > 0 ? o.goodUnits / o.totalUnits : 1;
  const oee = availability * performance * quality;
  const scrapUnits = o.totalUnits - o.goodUnits;
  return {
    runtimeMinutes: round2(runtimeMinutes),
    availabilityPct: round2(availability * 100),
    performancePct: round2(performance * 100),
    performanceRawPct: round2(performanceRaw * 100),
    qualityPct: round2(quality * 100),
    oeePct: round2(oee * 100),
    scrapUnits,
    scrapRatePct: o.totalUnits > 0 ? round2((scrapUnits / o.totalUnits) * 100) : 0,
    throughputPerHour: runtimeMinutes > 0 ? round2(o.goodUnits / (runtimeMinutes / 60)) : 0,
    attainmentPct: o.plannedUnits === undefined ? null : round2((o.goodUnits / o.plannedUnits) * 100),
  };
}

export function faixaDe(oeePct: number): Faixa {
  if (oeePct >= 85) return "excellent"; // world-class OEE benchmark
  if (oeePct >= 65) return "good";
  if (oeePct >= 45) return "watch";
  return "critical";
}

function severidade(score: number): Severidade {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 40) return "medium";
  return "low";
}

export function alertasDaOrdem(o: OrdemEntrada): Alerta[] {
  const k = indicadores(o);
  const out: Alerta[] = [];
  if (o.stage === "blocked") {
    out.push({ orderId: o.id, type: "blocked", severity: "high", score: 75,
      detail: `stage=blocked line=${o.line} downtimeMinutes=${o.downtimeMinutes}` });
  }
  if (k.oeePct < 45 && o.stage !== "queued") {
    const score = round2(clamp(100 - k.oeePct, 0, 100));
    out.push({ orderId: o.id, type: "low-oee", severity: severidade(score), score,
      detail: `oeePct=${k.oeePct} availabilityPct=${k.availabilityPct} performancePct=${k.performancePct} qualityPct=${k.qualityPct}` });
  }
  if (k.scrapRatePct >= 5) {
    const score = round2(clamp(k.scrapRatePct * 6, 0, 100));
    out.push({ orderId: o.id, type: "scrap", severity: severidade(score), score,
      detail: `scrapRatePct=${k.scrapRatePct} scrapUnits=${k.scrapUnits} totalUnits=${o.totalUnits}` });
  }
  const downtimePct = (o.downtimeMinutes / o.plannedMinutes) * 100;
  if (downtimePct >= 15) {
    const score = round2(clamp(downtimePct * 2.5, 0, 100));
    out.push({ orderId: o.id, type: "downtime", severity: severidade(score), score,
      detail: `downtimeMinutes=${o.downtimeMinutes} plannedMinutes=${o.plannedMinutes} downtimePct=${round2(downtimePct)}` });
  }
  if (k.attainmentPct !== null && k.attainmentPct < 80 && o.stage !== "queued") {
    const score = round2(clamp(100 - k.attainmentPct, 0, 100));
    out.push({ orderId: o.id, type: "behind-plan", severity: severidade(score), score,
      detail: `attainmentPct=${k.attainmentPct} goodUnits=${o.goodUnits} plannedUnits=${o.plannedUnits}` });
  }
  return out.sort((a, b) => b.score - a.score);
}

const ORDEM_SEV: Record<Severidade, number> = { critical: 0, high: 1, medium: 2, low: 3 };

export function analisar(entradas: unknown, referenceDate = "2026-12-17"): Analise {
  const lista = Array.isArray(entradas)
    ? entradas
    : (entradas as { orders?: unknown })?.orders;
  if (!Array.isArray(lista) || lista.length === 0)
    throw new ErroProducao('expected a non-empty array of orders or {"orders":[...]}');
  if (lista.length > 500) throw new ErroProducao("at most 500 orders per analysis");
  const ordens = lista.map((r, i) => validarOrdem(r, i));
  const ids = new Set<string>();
  for (const o of ordens) {
    if (ids.has(o.id)) throw new ErroProducao(`duplicate order id: ${o.id}`);
    ids.add(o.id);
  }
  const analisadas: OrdemAnalisada[] = ordens.map((o) => {
    const k = indicadores(o);
    return {
      id: o.id, product: o.product, line: o.line, stage: o.stage,
      ...k, band: faixaDe(k.oeePct), alerts: alertasDaOrdem(o),
    };
  });
  const alerts = analisadas.flatMap((o) => o.alerts)
    .sort((a, b) => ORDEM_SEV[a.severity] - ORDEM_SEV[b.severity] || b.score - a.score || a.orderId.localeCompare(b.orderId));

  // Queued orders have not run yet: they stay in the pipeline counts but
  // out of the weighted OEE means and best/worst picks.
  const activeIdx = analisadas.map((o, i) => i).filter((i) => analisadas[i].stage !== "queued");
  const meanIdx = activeIdx.length ? activeIdx : analisadas.map((_, i) => i);
  const totalPlanned = meanIdx.reduce((s, i) => s + ordens[i].plannedMinutes, 0);
  const weighted = (pick: (o: OrdemAnalisada) => number) =>
    round2(meanIdx.reduce((s, i) => s + pick(analisadas[i]) * ordens[i].plannedMinutes, 0) / totalPlanned);
  const totalGood = analisadas.reduce((s, o) => s + (ordens.find((x) => x.id === o.id)?.goodUnits ?? 0), 0);
  const totalScrap = analisadas.reduce((s, o) => s + o.scrapUnits, 0);
  const totalUnitsAll = totalGood + totalScrap;

  const stages: Record<Etapa, number> = { queued: 0, setup: 0, running: 0, quality: 0, done: 0, blocked: 0 };
  const bands: Record<Faixa, number> = { excellent: 0, good: 0, watch: 0, critical: 0 };
  for (const o of analisadas) { stages[o.stage]++; bands[o.band]++; }
  const alertCounts: Record<Severidade, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const a of alerts) alertCounts[a.severity]++;

  const lineNames = [...new Set(analisadas.map((o) => o.line))].sort();
  const lines: LinhaResumo[] = lineNames.map((line) => {
    const idx = analisadas.map((o, i) => ({ o, raw: ordens[i] })).filter(({ o }) => o.line === line);
    const active = idx.filter(({ o }) => o.stage !== "queued");
    const meanSet = active.length ? active : idx;
    const planned = meanSet.reduce((s, { raw }) => s + raw.plannedMinutes, 0);
    const good = idx.reduce((s, { raw }) => s + raw.goodUnits, 0);
    const scrap = idx.reduce((s, { o }) => s + o.scrapUnits, 0);
    const runtimeH = meanSet.reduce((s, { o }) => s + o.runtimeMinutes, 0) / 60;
    return {
      line,
      orderCount: idx.length,
      goodUnits: good,
      scrapUnits: scrap,
      scrapRatePct: good + scrap > 0 ? round2((scrap / (good + scrap)) * 100) : 0,
      oeePct: round2(meanSet.reduce((s, { o, raw }) => s + o.oeePct * raw.plannedMinutes, 0) / planned),
      throughputPerHour: runtimeH > 0 ? round2(good / runtimeH) : 0,
    };
  });
  const bottleneck = [...lines].sort((a, b) => a.oeePct - b.oeePct)[0] ?? null;
  const ranked = meanIdx.map((i) => analisadas[i]);
  const best = [...ranked].sort((a, b) => b.oeePct - a.oeePct)[0];
  const worst = [...ranked].sort((a, b) => a.oeePct - b.oeePct)[0];

  const recommendations: string[] = [];
  if (alertCounts.critical > 0) recommendations.push("critical-alerts-first");
  if (stages.blocked > 0) recommendations.push("unblock-blocked-orders");
  if (alerts.some((a) => a.type === "scrap")) recommendations.push("investigate-scrap");
  if (alerts.some((a) => a.type === "downtime")) recommendations.push("attack-downtime-causes");
  if (bottleneck && lines.length > 1) recommendations.push("focus-bottleneck-line");
  if (alerts.some((a) => a.type === "behind-plan")) recommendations.push("recover-plan-attainment");
  if (recommendations.length === 0) recommendations.push("keep-routine-monitoring");

  return {
    orders: analisadas, alerts,
    summary: {
      referenceDate,
      orderCount: analisadas.length,
      lineCount: lineNames.length,
      totalGoodUnits: totalGood,
      totalScrapUnits: totalScrap,
      overallScrapRatePct: totalUnitsAll > 0 ? round2((totalScrap / totalUnitsAll) * 100) : 0,
      weightedOeePct: weighted((o) => o.oeePct),
      meanAvailabilityPct: weighted((o) => o.availabilityPct),
      meanPerformancePct: weighted((o) => o.performancePct),
      meanQualityPct: weighted((o) => o.qualityPct),
      totalThroughputPerHour: round2(analisadas.reduce((s, o) => s + o.throughputPerHour, 0)),
      stages, bands, alertCounts, lines,
      bottleneckLine: bottleneck?.line ?? null,
      bestOrderId: best?.id ?? null,
      worstOrderId: worst?.id ?? null,
      recommendations,
    },
  };
}
