# ARA 1225 · Gestor de Producción Industrial

[English](README.md) · [Português](README.pt-BR.md) · **Español**

![Demo de ARA 1225 Gestor de Producción Industrial](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo de ARA 1225" width="96" align="left">

**Una sala de control en forma de cinta transportadora para tus
órdenes de producción: OEE, desecho, throughput, paradas y la línea
cuello de botella, calculados localmente desde los números del turno
que registras.**

ARA 1225 organiza procesos e indicadores de producción industrial:
dale órdenes con minutos planificados, minutos de parada, tasa
ideal, unidades totales y buenas, y devuelve disponibilidad,
rendimiento y calidad (los tres factores del OEE), el propio OEE,
tasa de desecho, throughput, cumplimiento del plan, conteo del
pipeline de etapas (en cola → setup → produciendo → calidad →
terminada, más bloqueada), agregados por línea con la línea cuello
de botella, alertas con severidad y próximos pasos recomendados.
Todo funciona en tu máquina: sin cuenta, sin telemetría, sin red
externa, cero dependencias (solo la biblioteca estándar de Node 22+).

<br clear="left">

![Sala de control en cinta con estaciones, cajas y tarjetas de OEE](assets/print.png)

## Qué hace

- **OEE por orden** — disponibilidad (tiempo en marcha ÷ tiempo
  planificado) × rendimiento (tasa real ÷ tasa ideal, limitado al
  100% con el valor bruto expuesto) × calidad (buenas ÷ totales), en
  bandas excelente (≥85%, el benchmark de clase mundial) / buena /
  atención / crítica.
- **Desecho y throughput** — unidades y tasa de desecho, unidades
  buenas por hora en marcha y cumplimiento del plan frente a
  `plannedUnits`.
- **Pipeline del proceso** — órdenes organizadas por etapa (en cola,
  setup, produciendo, calidad, terminada, bloqueada); las órdenes en
  cola quedan en el conteo del pipeline, pero fuera de los promedios
  ponderados de OEE hasta que produzcan.
- **Líneas y cuello de botella** — OEE, unidades buenas/desecho y
  throughput por línea, con la línea de menor OEE señalada como
  cuello de botella.
- **Alertas con severidad** — orden bloqueada, OEE bajo, desecho
  ≥5%, parada ≥15% del tiempo planificado y cumplimiento del plan
  <80%, cada una con puntuación 0–100, ordenadas de la más grave a
  la menos grave, más códigos de recomendación.
- **Página cinta trilingüe** — interfaz completa en inglés (por
  defecto), portugués y español, con selector EN/PT/ES visible y
  preferencia guardada en `localStorage`. El héroe es la propia
  línea de producción: estaciones sobre una cinta de rodillos en
  movimiento con cajas de las órdenes; hacer clic en una estación
  filtra las tarjetas y la cinta se puede pausar. También puedes
  evaluar tu propia orden en el formulario.

![OEE por orden, generado por el propio agente](assets/grafico.svg)

## Ejemplo real (demo determinística)

```console
$ ./bin/ara1225 demo
ARA 1225 Industrial Production Manager — demo (fictional orders) (2026-12-17)
Orders: 8 · Lines: 3 · Weighted OEE: 79.79% · Scrap rate: 3.96%
Good units: 6286 · Scrap units: 259 · Throughput: 883.82 good/h
Stages: queued 1 · setup 1 · running 2 · quality 1 · done 2 · blocked 1

Orders (OEE = availability × performance × quality):
  OP-101  Gear housing   L1 running  OEE  89.79%  A     95  P  96.49  Q  97.95  scrap  2.05%   113.42/h  excellent
  OP-103  Valve body     L2 blocked  OEE  44.17%  A  60.42  P  82.76  Q  88.33  scrap 11.67%    65.79/h  critical
  OP-107  Bearing seat   L1 done     OEE  96.07%  A  98.33  P  98.52  Q  99.17  scrap  0.83%   136.78/h  excellent
  ...

Lines:
  L1  orders 3  OEE 88.83%  good 3228  scrap 117 (3.5%)  141.58/h
  L2  orders 3  OEE 68.09%  good 1422  scrap 58 (3.92%)  113.46/h
  L3  orders 2  OEE 77.83%  good 1636  scrap 84 (4.88%)  123.78/h

Alerts: 9 (critical 1, high 2, medium 4, low 2)
  [critical] OP-103 downtime score=98.96 downtimeMinutes=190 plannedMinutes=480 downtimePct=39.58
  [high] OP-103 blocked score=75 stage=blocked line=L2 downtimeMinutes=190
  ...
Bottleneck line: L2 · Best order: OP-107 · Worst order: OP-103
```

Organiza tus propias órdenes desde un JSON (mira
`exemplo/ordens.json`):

```console
$ ./bin/ara1225 analyze exemplo/ordens.json
$ ./bin/ara1225 analyze exemplo/ordens.json --json
```

La entrada es un array de órdenes o `{"orders":[...]}`. Cada orden
necesita `id`, `product`, `line`, `stage`
(`queued|setup|running|quality|done|blocked`), `plannedMinutes`,
`downtimeMinutes`, `idealRatePerHour`, `totalUnits` y `goodUnits`;
`plannedUnits` es opcional.

## Cómo ejecutar

Requiere Node.js 22.18+ (type stripping nativo de TypeScript). Sin
instalación, sin dependencias.

```console
./bin/ara1225 demo          # demo offline con órdenes ficticias
./bin/ara1225 serve         # sala de control en http://127.0.0.1:12250/
./bin/ara1225 grafico       # imprime el gráfico SVG determinístico
./bin/ara1225 --version
make test                   # node --test tests/*.test.ts
make check                  # pruebas + diff del gráfico + demo + ejemplo
```

## API local

El servidor escucha **solo** en `127.0.0.1:12250`.

| Ruta | Descripción |
|---|---|
| `GET /` | Página cinta trilingüe (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1225","porta":12250}` |
| `GET /api/demo` | Análisis completo de las 8 órdenes ficticias de la demo |
| `POST /api/analyze` | Cuerpo: `{"orders":[...]}` → órdenes, alertas, resumen |

La entrada inválida devuelve HTTP 400 con un mensaje `error` claro.

## Pruebas

```console
make test
```

17 pruebas cubren el núcleo de OEE/desecho/throughput, reglas de
alerta, pipeline y cuello de botella, validación de entrada,
determinismo de la demo y del gráfico, el contrato HTTP y la regla
trilingüe (diccionarios EN/PT/ES con conjuntos de claves idénticos,
selector + preferencia guardada + inglés por defecto en el HTML
servido y los tres READMEs enlazándose entre sí).

## Privacidad

Local y privado por diseño: el servidor escucha solo en `127.0.0.1`,
sin CDN, sin telemetría, sin cuenta y sin peticiones externas. Tus
datos de producción nunca salen de la máquina; la única preferencia
guardada es el idioma de la interfaz en el `localStorage` del
navegador.

## Límites honestos

Esta sala de control **no observa nada por sí sola**: no se conecta a
ninguna máquina, PLC, sensor ni MES; solo razona sobre los números de
turno que escribes o pegas, con reglas simples y transparentes.
**No** reemplaza el criterio de ingeniería de producción ni los
procedimientos de seguridad de la planta; si una orden está bloqueada
por seguridad, sigue primero los procedimientos de tu planta. Las
órdenes de la demo son ficticias, con fecha de referencia fija
(2026-12-17).

## Licencia

MIT © 2026 allyxzs — mira [LICENSE](LICENSE).
