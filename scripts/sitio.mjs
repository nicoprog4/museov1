/**
 * Abre o construye uno de los dos sitios. Uso: node scripts/sitio.mjs <oficial|beta> <dev|build|start>
 * El oficial corre en http://localhost:3000 y la beta en http://localhost:3001.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const [sitio, accion, ...extra] = process.argv.slice(2);
const puerto = { oficial: "3000", beta: "3001" }[sitio];
if (!puerto || !["dev", "build", "start"].includes(accion)) {
  console.error("Uso: node scripts/sitio.mjs <oficial|beta> <dev|build|start>");
  process.exit(1);
}

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const args = [next, accion, ...(accion === "build" ? [] : ["-p", puerto]), ...extra];
spawn(process.execPath, args, { stdio: "inherit", env: { ...process.env, SITIO: sitio } }).on("exit", (code) =>
  process.exit(code ?? 0),
);
