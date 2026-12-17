# ARA 1225 · Gestor de Produção Industrial

[English](README.md) · **Português** · [Español](README.es.md)

![Demo do ARA 1225 Gestor de Produção Industrial](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo do ARA 1225" width="96" align="left">

**Uma sala de controle em forma de esteira para suas ordens de
produção — OEE, refugo, throughput, paradas e a linha gargalo,
calculados localmente a partir dos números do turno que você
registra.**

O ARA 1225 organiza processos e indicadores de produção industrial:
informe ordens com minutos planejados, minutos de parada, taxa ideal,
unidades totais e boas, e ele devolve disponibilidade, desempenho e
qualidade (os três fatores do OEE), o próprio OEE, taxa de refugo,
throughput, atingimento do plano, contagem do pipeline de etapas (na
fila → setup → produzindo → qualidade → concluída, mais bloqueada),
agregados por linha com a linha gargalo, alertas com severidade e
próximos passos recomendados. Tudo roda na sua máquina: sem conta,
sem telemetria, sem rede externa, zero dependências (só a biblioteca
padrão do Node 22+).

<br clear="left">

![Sala de controle em esteira com estações, caixas e cartões de OEE](assets/print.png)

## O que faz

- **OEE por ordem** — disponibilidade (tempo rodando ÷ tempo
  planejado) × desempenho (taxa real ÷ taxa ideal, limitado a 100%
  com o valor bruto exposto) × qualidade (boas ÷ totais), em faixas
  excelente (≥85%, o benchmark de classe mundial) / boa / atenção /
  crítica.
- **Refugo e throughput** — unidades e taxa de refugo, unidades boas
  por hora rodando e atingimento do plano versus `plannedUnits`.
- **Pipeline do processo** — ordens organizadas por etapa (na fila,
  setup, produzindo, qualidade, concluída, bloqueada); ordens na fila
  ficam na contagem do pipeline, mas fora das médias ponderadas de
  OEE até rodarem.
- **Linhas e gargalo** — OEE, unidades boas/refugo e throughput por
  linha, com a linha de menor OEE apontada como gargalo.
- **Alertas com severidade** — ordem bloqueada, OEE baixo, refugo
  ≥5%, parada ≥15% do tempo planejado e atingimento do plano <80%,
  cada um com pontuação 0–100, ordenados do mais grave ao menos
  grave, mais códigos de recomendação.
- **Página esteira trilíngue** — interface completa em inglês
  (padrão), português e espanhol, com seletor EN/PT/ES visível e
  preferência salva em `localStorage`. O herói é a própria linha de
  produção: estações sobre uma esteira de roletes em movimento com
  caixas das ordens; clicar numa estação filtra os cartões e a
  esteira pode ser pausada. Você também avalia sua própria ordem no
  formulário.

![OEE por ordem, gerado pelo próprio agente](assets/grafico.svg)

## Exemplo real (demo determinística)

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

Organize suas próprias ordens a partir de um JSON (veja
`exemplo/ordens.json`):

```console
$ ./bin/ara1225 analyze exemplo/ordens.json
$ ./bin/ara1225 analyze exemplo/ordens.json --json
```

A entrada é um array de ordens ou `{"orders":[...]}`. Cada ordem
precisa de `id`, `product`, `line`, `stage`
(`queued|setup|running|quality|done|blocked`), `plannedMinutes`,
`downtimeMinutes`, `idealRatePerHour`, `totalUnits` e `goodUnits`;
`plannedUnits` é opcional.

## Como rodar

Requer Node.js 22.18+ (type stripping nativo de TypeScript). Sem
instalação, sem dependências.

```console
./bin/ara1225 demo          # demo offline com ordens fictícias
./bin/ara1225 serve         # sala de controle em http://127.0.0.1:12250/
./bin/ara1225 grafico       # imprime o gráfico SVG determinístico
./bin/ara1225 --version
make test                   # node --test tests/*.test.ts
make check                  # testes + diff do gráfico + demo + exemplo
```

## API local

O servidor escuta **só** em `127.0.0.1:12250`.

| Rota | Descrição |
|---|---|
| `GET /` | Página esteira trilíngue (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1225","porta":12250}` |
| `GET /api/demo` | Análise completa das 8 ordens fictícias da demo |
| `POST /api/analyze` | Corpo: `{"orders":[...]}` → ordens, alertas, resumo |

Entrada inválida retorna HTTP 400 com mensagem `error` clara.

## Testes

```console
make test
```

17 testes cobrem o núcleo de OEE/refugo/throughput, regras de
alerta, pipeline e gargalo, validação de entrada, determinismo da
demo e do gráfico, o contrato HTTP e a regra trilíngue (dicionários
EN/PT/ES com conjuntos de chaves idênticos, seletor + preferência
salva + inglês padrão no HTML servido e os três READMEs se linkando).

## Privacidade

Local e privado por desenho: o servidor escuta só em `127.0.0.1`, sem
CDN, sem telemetria, sem conta e sem requisição externa. Seus dados
de produção nunca saem da máquina; a única preferência guardada é o
idioma da interface no `localStorage` do navegador.

## Limites honestos

Esta sala de controle **não observa nada sozinha**: não se conecta a
máquina, CLP, sensor nem MES — só raciocina sobre os números de turno
que você digita ou cola, com regras simples e transparentes. **Não**
substitui o julgamento da engenharia de produção nem os
procedimentos de segurança do chão de fábrica; se uma ordem está
bloqueada por segurança, siga primeiro os procedimentos da sua
planta. As ordens da demo são fictícias, com data de referência fixa
(2026-12-17).

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
