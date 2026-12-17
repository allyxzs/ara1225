import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let server: Server;
let baseUrl = "";

before(async () => {
  server = criarServidor();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
});
after(() => server.close());

test("GET /api/health exact contract", async () => {
  const r = await fetch(`${baseUrl}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara1225", porta: 12250 });
});

test("GET /api/demo returns the fictional production analysis", async () => {
  const r = await fetch(`${baseUrl}/api/demo`);
  const d = await r.json();
  assert.equal(d.summary.orderCount, 8);
  assert.equal(d.summary.bottleneckLine, "L2");
  assert.ok(d.alerts.length > 0);
});

test("POST /api/analyze evaluates user orders", async () => {
  const r = await fetch(`${baseUrl}/api/analyze`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ orders: [{ id: "OP-Z", product: "Valve", line: "L9", stage: "blocked", plannedMinutes: 480, downtimeMinutes: 200, idealRatePerHour: 90, totalUnits: 300, goodUnits: 260, plannedUnits: 700 }] }),
  });
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.orders[0].id, "OP-Z");
  assert.ok(d.alerts.some((a: { type: string }) => a.type === "blocked"));
  assert.ok(d.orders[0].oeePct < 45);
});

test("POST /api/analyze rejects invalid JSON and invalid orders", async () => {
  const bad = await fetch(`${baseUrl}/api/analyze`, { method: "POST", body: "{nope" });
  assert.equal(bad.status, 400);
  const bad2 = await fetch(`${baseUrl}/api/analyze`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ orders: [{ id: "Z", plannedMinutes: -1 }] }),
  });
  assert.equal(bad2.status, 400);
});

test("GET / serves the trilingual conveyor page; unknown route 404s", async () => {
  const r = await fetch(`${baseUrl}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.ok(html.includes("ARA 1225"));
  assert.ok(html.includes('data-lang="en"') && html.includes('data-lang="pt"') && html.includes('data-lang="es"'));
  const nf = await fetch(`${baseUrl}/nope`);
  assert.equal(nf.status, 404);
});
