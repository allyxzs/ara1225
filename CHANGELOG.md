# Changelog

## 1.0.0 — 2026-12-17

- First release: ARA 1225 Industrial Production Manager (Gestor de
  Produção Industrial), family 12xx Trabalho, Negócios & Produção.
- Organizes production orders by stage (queued, setup, running,
  quality, done, blocked) and computes OEE from availability,
  performance and quality, plus scrap rate, throughput, plan
  attainment, per-line aggregates, the bottleneck line, alerts with
  severity and recommendations.
- CLI: `demo`, `analyze <orders.json>`, `grafico`, `serve`,
  `--version`.
- Local API on 127.0.0.1:12250 (`/api/health`, `/api/demo`,
  `POST /api/analyze`) and a trilingual conveyor-belt page (EN
  default, PT, ES) with a saved language preference; clicking a
  station filters the orders and the belt can be paused.
- Deterministic demo (8 fictional orders, 3 lines, 2026-12-17) and
  chart.
