// demo.ts — deterministic offline demo: 8 fictional production orders
// across 3 lines, fixed reference date.
import { analisar } from "./producao.ts";
import type { Analise, OrdemEntrada } from "./producao.ts";

export const DATA_REFERENCIA = "2026-12-17";

export const ORDENS_DEMO: OrdemEntrada[] = [
  { id: "OP-101", product: "Gear housing", line: "L1", stage: "running", plannedMinutes: 480, downtimeMinutes: 24, idealRatePerHour: 120, totalUnits: 880, goodUnits: 862, plannedUnits: 900 },
  { id: "OP-102", product: "Steel bracket", line: "L1", stage: "quality", plannedMinutes: 480, downtimeMinutes: 40, idealRatePerHour: 200, totalUnits: 1380, goodUnits: 1290, plannedUnits: 1500 },
  { id: "OP-103", product: "Valve body", line: "L2", stage: "blocked", plannedMinutes: 480, downtimeMinutes: 190, idealRatePerHour: 90, totalUnits: 360, goodUnits: 318, plannedUnits: 680 },
  { id: "OP-104", product: "Motor shaft", line: "L2", stage: "running", plannedMinutes: 480, downtimeMinutes: 18, idealRatePerHour: 150, totalUnits: 1120, goodUnits: 1104, plannedUnits: 1150 },
  { id: "OP-105", product: "Pump cover", line: "L3", stage: "done", plannedMinutes: 420, downtimeMinutes: 12, idealRatePerHour: 110, totalUnits: 740, goodUnits: 731, plannedUnits: 720 },
  { id: "OP-106", product: "Flange ring", line: "L3", stage: "setup", plannedMinutes: 480, downtimeMinutes: 95, idealRatePerHour: 180, totalUnits: 980, goodUnits: 905, plannedUnits: 1350 },
  { id: "OP-107", product: "Bearing seat", line: "L1", stage: "done", plannedMinutes: 480, downtimeMinutes: 8, idealRatePerHour: 140, totalUnits: 1085, goodUnits: 1076, plannedUnits: 1050 },
  { id: "OP-108", product: "Pipe elbow", line: "L2", stage: "queued", plannedMinutes: 480, downtimeMinutes: 0, idealRatePerHour: 160, totalUnits: 0, goodUnits: 0, plannedUnits: 1200 },
];

export function executarDemo(): Analise {
  return analisar(ORDENS_DEMO, DATA_REFERENCIA);
}

export function relatorioDemo(a: Analise = executarDemo(), titulo = "demo (fictional orders)"): string {
  const s = a.summary;
  const lines = [
    `ARA 1225 Industrial Production Manager — ${titulo} (${s.referenceDate})`,
    `Orders: ${s.orderCount} · Lines: ${s.lineCount} · Weighted OEE: ${s.weightedOeePct}% · Scrap rate: ${s.overallScrapRatePct}%`,
    `Good units: ${s.totalGoodUnits} · Scrap units: ${s.totalScrapUnits} · Throughput: ${s.totalThroughputPerHour} good/h`,
    `Stages: queued ${s.stages.queued} · setup ${s.stages.setup} · running ${s.stages.running} · quality ${s.stages.quality} · done ${s.stages.done} · blocked ${s.stages.blocked}`,
    "",
    "Orders (OEE = availability × performance × quality):",
    ...a.orders.map((o) =>
      `  ${o.id.padEnd(7)} ${o.product.padEnd(14)} ${o.line} ${o.stage.padEnd(8)} OEE ${String(o.oeePct).padStart(6)}%  A ${String(o.availabilityPct).padStart(6)}  P ${String(o.performancePct).padStart(6)}  Q ${String(o.qualityPct).padStart(6)}  scrap ${String(o.scrapRatePct).padStart(5)}%  ${String(o.throughputPerHour).padStart(7)}/h  ${o.band}`),
    "",
    "Lines:",
    ...s.lines.map((l) =>
      `  ${l.line}  orders ${l.orderCount}  OEE ${l.oeePct}%  good ${l.goodUnits}  scrap ${l.scrapUnits} (${l.scrapRatePct}%)  ${l.throughputPerHour}/h`),
    "",
    `Alerts: ${a.alerts.length} (critical ${s.alertCounts.critical}, high ${s.alertCounts.high}, medium ${s.alertCounts.medium}, low ${s.alertCounts.low})`,
    ...a.alerts.map((al) => `  [${al.severity}] ${al.orderId} ${al.type} score=${al.score} ${al.detail}`),
    "",
    `Bottleneck line: ${s.bottleneckLine} · Best order: ${s.bestOrderId} · Worst order: ${s.worstOrderId}`,
    `Recommendations: ${s.recommendations.join(", ")}`,
    "Note: shift numbers supplied by you (fictional in the demo) — this",
    "connects to no machine or MES and does not replace production",
    "engineering judgment or safety procedures on the shop floor.",
  ];
  return lines.join("\n") + "\n";
}
