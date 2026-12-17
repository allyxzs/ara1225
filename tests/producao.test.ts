import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, indicadores, faixaDe, ErroProducao } from "../src/producao.ts";
import { executarDemo, ORDENS_DEMO } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

const base = {
  id: "OP-X", product: "Widget", line: "L1", stage: "running" as const,
  plannedMinutes: 480, downtimeMinutes: 0, idealRatePerHour: 100,
  totalUnits: 800, goodUnits: 800, plannedUnits: 800,
};

test("perfect shift: OEE 100, no scrap, throughput = ideal rate", () => {
  const k = indicadores(base);
  assert.equal(k.availabilityPct, 100);
  assert.equal(k.performancePct, 100);
  assert.equal(k.qualityPct, 100);
  assert.equal(k.oeePct, 100);
  assert.equal(k.scrapUnits, 0);
  assert.equal(k.throughputPerHour, 100);
  assert.equal(k.attainmentPct, 100);
  assert.equal(faixaDe(100), "excellent");
});

test("OEE multiplies availability × performance × quality", () => {
  // 480 planned, 96 down -> A=80%; runtime 384min=6.4h, ideal 640,
  // total 512 -> P=80%; good 460.8-> use 461? keep exact: good 409.6 no.
  const k = indicadores({ ...base, downtimeMinutes: 96, totalUnits: 512, goodUnits: 410 });
  assert.equal(k.availabilityPct, 80);
  assert.equal(k.performancePct, 80);
  assert.equal(k.qualityPct, 80.08); // 410/512
  assert.ok(Math.abs(k.oeePct - 0.8 * 0.8 * (410 / 512) * 100) < 0.02);
  assert.equal(k.scrapUnits, 102);
  assert.equal(k.scrapRatePct, 19.92);
});

test("performance is capped at 100 for OEE but raw value is exposed", () => {
  const k = indicadores({ ...base, totalUnits: 960, goodUnits: 960 });
  assert.equal(k.performanceRawPct, 120);
  assert.equal(k.performancePct, 100);
  assert.equal(k.oeePct, 100);
});

test("bands follow the 85/65/45 OEE thresholds", () => {
  assert.equal(faixaDe(85), "excellent");
  assert.equal(faixaDe(84.99), "good");
  assert.equal(faixaDe(65), "good");
  assert.equal(faixaDe(45), "watch");
  assert.equal(faixaDe(44.99), "critical");
});

test("demo: 8 orders, 3 lines, pipeline counts, bottleneck L2", () => {
  const a = executarDemo();
  const s = a.summary;
  assert.equal(s.orderCount, 8);
  assert.equal(s.lineCount, 3);
  assert.equal(s.referenceDate, "2026-12-17");
  assert.deepEqual(s.stages, { queued: 1, setup: 1, running: 2, quality: 1, done: 2, blocked: 1 });
  assert.equal(s.totalGoodUnits, ORDENS_DEMO.reduce((t, o) => t + o.goodUnits, 0));
  assert.equal(s.totalScrapUnits, ORDENS_DEMO.reduce((t, o) => t + o.totalUnits - o.goodUnits, 0));
  assert.equal(s.bottleneckLine, "L2");
  assert.equal(s.bestOrderId, "OP-107");
  assert.equal(s.worstOrderId, "OP-103"); // queued OP-108 excluded from ranking
  assert.ok(s.weightedOeePct > 0 && s.weightedOeePct <= 100);
  const l1 = s.lines.find((l) => l.line === "L1")!;
  assert.equal(l1.orderCount, 3);
  assert.ok(l1.oeePct > s.lines.find((l) => l.line === "L2")!.oeePct);
});

test("alerts: blocked/downtime/scrap/behind-plan fire on demo, sorted by severity", () => {
  const a = executarDemo();
  const types = (id: string) => a.orders.find((o) => o.id === id)!.alerts.map((x) => x.type);
  assert.ok(types("OP-103").includes("blocked"));
  assert.ok(types("OP-103").includes("downtime"));
  assert.ok(types("OP-103").includes("scrap"));
  assert.ok(types("OP-103").includes("low-oee"));
  assert.ok(types("OP-103").includes("behind-plan"));
  assert.deepEqual(types("OP-107"), []);
  assert.deepEqual(types("OP-108"), []); // queued: no OEE/plan alerts yet
  assert.equal(a.alerts[0].severity, "critical");
  assert.ok(a.summary.recommendations.includes("unblock-blocked-orders"));
  assert.ok(a.summary.recommendations.includes("focus-bottleneck-line"));
});

test("validation rejects bad input with clear errors", () => {
  assert.throws(() => analisar([]), ErroProducao);
  assert.throws(() => analisar([{ ...base, goodUnits: 900 }]), /goodUnits/);
  assert.throws(() => analisar([{ ...base, downtimeMinutes: 999 }]), /downtimeMinutes/);
  assert.throws(() => analisar([{ ...base, stage: "flying" }]), /stage/);
  assert.throws(() => analisar([{ ...base, idealRatePerHour: 0 }]), /idealRatePerHour/);
  assert.throws(() => analisar([base, base]), /duplicate/);
  assert.throws(() => analisar({ orders: "nope" }), ErroProducao);
});

test("defaults: missing stage/line/downtime get sane values; array input works", () => {
  const a = analisar([{ id: "A", plannedMinutes: 60, idealRatePerHour: 60, totalUnits: 55, goodUnits: 54 }]);
  assert.equal(a.orders[0].stage, "running");
  assert.equal(a.orders[0].line, "L1");
  assert.equal(a.orders[0].availabilityPct, 100);
  assert.equal(a.orders[0].attainmentPct, null);
});

test("demo and chart are deterministic", () => {
  assert.deepEqual(executarDemo(), executarDemo());
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.ok(svg.includes("ARA 1225"));
  assert.ok(svg.includes("OP-103"));
  assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(svg));
});
