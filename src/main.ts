// main.ts — CLI of ARA 1225 Industrial Production Manager
// (Gestor de Produção Industrial).
//
//   bin/ara1225 demo [--json]
//   bin/ara1225 analyze exemplo/ordens.json [--json]
//   bin/ara1225 grafico [file.svg]
//   bin/ara1225 serve [--porta 12250]
//   bin/ara1225 --version

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analisar, ErroProducao } from "./producao.ts";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

export { VERSAO };

const AJUDA = `ARA 1225 · Industrial Production Manager ${VERSAO}
A conveyor-belt control room for production orders — local and private.

Organizes production processes and industrial indicators from shift
numbers you describe: planned minutes, downtime, ideal rate, total and
good units become availability, performance and quality (the OEE
factors), OEE itself, scrap rate, throughput, plan attainment, stage
pipeline counts and the bottleneck line, with alerts and next steps.
It connects to no machine, PLC, sensor or MES — it reasons over the
numbers you give it.

Usage:
  ./bin/ara1225 demo                          offline demo (fictional orders)
  ./bin/ara1225 demo --json                   the same demo as JSON
  ./bin/ara1225 analyze exemplo/ordens.json   organize orders from a JSON file
  ./bin/ara1225 analyze file.json --json      full analysis as JSON
  ./bin/ara1225 grafico                       print assets/grafico.svg
  ./bin/ara1225 grafico out.svg               write the chart to out.svg
  ./bin/ara1225 serve                         control room at http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara1225 --version                     version
  ./bin/ara1225 help                          this help

Input JSON: an array of orders, or {"orders":[...]}. Each order:
  id, product, line, stage (queued|setup|running|quality|done|blocked),
  plannedMinutes, downtimeMinutes, idealRatePerHour, totalUnits,
  goodUnits, and optionally plannedUnits.
`;

function opcao(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}

export function main(argv: string[]): number {
  const [cmd, ...rest] = argv;
  try {
    if (cmd === "--version" || cmd === "-v" || cmd === "version") {
      console.log(`ara1225 ${VERSAO}`);
    } else if (cmd === undefined || cmd === "help" || cmd === "--help" || cmd === "-h") {
      console.log(AJUDA);
    } else if (cmd === "demo") {
      const demo = executarDemo();
      console.log(rest.includes("--json") ? JSON.stringify(demo, null, 2) : relatorioDemo(demo).trimEnd());
    } else if (cmd === "analyze" || cmd === "organizar" || cmd === "analizar") {
      const file = rest.find((a) => !a.startsWith("--"));
      if (!file) throw new ErroProducao("usage: ara1225 analyze <orders.json> [--json]");
      let parsed: unknown;
      try { parsed = JSON.parse(readFileSync(file, "utf-8")); }
      catch (e) { throw new ErroProducao(`could not read JSON from ${file}: ${(e as Error).message}`); }
      const analise = analisar(parsed);
      console.log(rest.includes("--json") ? JSON.stringify(analise, null, 2) : relatorioDemo(analise, `analysis of ${file}`).trimEnd());
    } else if (cmd === "grafico") {
      const svg = gerarGrafico();
      const file = rest.find((a) => !a.startsWith("--"));
      if (file) { writeFileSync(file, svg); console.log(`wrote ${file}`); }
      else process.stdout.write(svg);
    } else if (cmd === "serve") {
      const porta = Number(opcao(rest, "--porta") ?? opcao(rest, "--port") ?? PORTA_PADRAO);
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535)
        throw new ErroProducao("--porta must be an integer 1..65535");
      servir(porta);
    } else {
      console.error(`unknown command: ${cmd}\n\n${AJUDA}`);
      return 2;
    }
    return 0;
  } catch (e) {
    console.error(`error: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
