/**
 * Abre o construye uno de los dos sitios. Uso: node scripts/sitio.mjs <oficial|beta> <dev|build|start>
 * El oficial corre en http://localhost:3000 y la beta en http://localhost:3001.
 * La primera vez, si faltan las dependencias, las instala antes de seguir.
 */
import { execSync, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const [sitio, accion, ...extra] = process.argv.slice(2);
const puerto = { oficial: "3000", beta: "3001" }[sitio];
if (!puerto || !["dev", "build", "start"].includes(accion)) {
  console.error("Uso: node scripts/sitio.mjs <oficial|beta> <dev|build|start>");
  process.exit(1);
}

const [mayor, menor] = process.versions.node.split(".").map(Number);
if (mayor < 20 || (mayor === 20 && menor < 9)) {
  console.error(`Tienes Node ${process.versions.node} y este proyecto necesita 20.9 o superior. Descárgalo en https://nodejs.org`);
  process.exit(1);
}

const raiz = fileURLToPath(new URL("..", import.meta.url));
if (!existsSync(new URL("../node_modules/next/package.json", import.meta.url))) {
  console.log("Primera vez en este equipo: instalando dependencias (puede tardar unos minutos)...");
  try {
    execSync("npm ci --include=dev", { cwd: raiz, stdio: "inherit" });
  } catch {
    console.error("No se pudieron instalar las dependencias. Revisa tu conexión y vuelve a intentarlo.");
    process.exit(1);
  }
}

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const args = [next, accion, ...(accion === "build" ? [] : ["-p", puerto]), ...extra];
spawn(process.execPath, args, { stdio: "inherit", env: { ...process.env, SITIO: sitio } }).on("exit", (code) =>
  process.exit(code ?? 0),
);
