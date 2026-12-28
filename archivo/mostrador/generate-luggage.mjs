/**
 * Genera los modelos GLB ilustrativos del mostrador (archivo/mostrador/models/*.glb).
 *
 * Son piezas construidas con primitivas de three.js para el prototipo: NO son
 * escaneos ni productos oficiales de TOTTO. Cuando la marca entregue sus GLB,
 * basta con reemplazar los archivos y conservar los nombres.
 *
 * Uso: node archivo/mostrador/generate-luggage.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// GLTFExporter usa FileReader (API de navegador). Polyfill mínimo para Node.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buffer).toString("base64")}`;
      this.onloadend?.();
    });
  }
};

const mat = (color, { roughness = 0.45, metalness = 0, name } = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, name });

const M = {
  black: mat("#1a1a1a", { roughness: 0.7, name: "goma-negra" }),
  zipper: mat("#0f0f0f", { roughness: 0.55, name: "cremallera" }),
  metal: mat("#b9bcc0", { roughness: 0.25, metalness: 1, name: "aluminio" }),
  yellow: mat("#ffc72c", { roughness: 0.4, name: "amarillo-senal" }),
  red: mat("#d71920", { roughness: 0.35, name: "rojo-bogota" }),
  white: mat("#f2f2f0", { roughness: 0.5, name: "blanco" }),
};

function add(group, geometry, material, [x, y, z] = [0, 0, 0], rotation) {
  const mesh = new THREE.Mesh(geometry.index ? geometry : mergeVertices(geometry, 1e-5), material);
  mesh.position.set(x, y, z);
  if (rotation) mesh.rotation.set(...rotation);
  group.add(mesh);
  return mesh;
}

/** Maleta rígida con nervaduras, cremallera perimetral, asas y ruedas 360°. */
function hardShell({ w, h, d, shell, accent, ribs = 4, horizontalRibs = false, wheel = 0.03 }) {
  const g = new THREE.Group();
  const lift = wheel * 2 + 0.012;
  const cy = lift + h / 2;

  add(g, new RoundedBoxGeometry(w, h, d, 4, Math.min(w, d) * 0.12), shell, [0, cy, 0]);

  // Cremallera perimetral (banda oscura apenas más grande que el casco).
  add(g, new RoundedBoxGeometry(w + 0.006, h + 0.006, 0.014, 2, Math.min(w, d) * 0.1), M.zipper, [0, cy, -d * 0.08]);

  // Nervaduras en ambas caras.
  for (const side of [1, -1]) {
    for (let i = 0; i < ribs; i++) {
      const t = (i + 1) / (ribs + 1) - 0.5;
      if (horizontalRibs) {
        add(g, new RoundedBoxGeometry(w * 0.78, 0.018, 0.012, 2, 0.005), shell, [0, cy + t * h * 0.8, side * (d / 2 + 0.002)]);
      } else {
        add(g, new RoundedBoxGeometry(0.018, h * 0.8, 0.012, 2, 0.005), shell, [t * w * 0.9, cy, side * (d / 2 + 0.002)]);
      }
    }
  }

  // Placa de acento frontal (sin logotipo: es un modelo ilustrativo).
  add(g, new RoundedBoxGeometry(w * 0.22, 0.03, 0.01, 2, 0.006), accent, [0, cy + h * 0.38, d / 2 + 0.008]);

  // Esquineras.
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      add(g, new RoundedBoxGeometry(0.05, 0.05, d * 0.9, 2, 0.015), M.black, [sx * (w / 2 - 0.02), cy + sy * (h / 2 - 0.02), 0]);
    }
  }

  // Asa superior.
  add(g, new RoundedBoxGeometry(0.12, 0.022, 0.03, 3, 0.01), M.black, [0, lift + h + 0.026, 0]);
  for (const sx of [-1, 1]) add(g, new THREE.BoxGeometry(0.018, 0.03, 0.03), M.black, [sx * 0.055, lift + h + 0.01, 0]);

  // Manija telescópica (extendida) en la cara trasera.
  const rodH = h * 0.55;
  for (const sx of [-1, 1]) {
    add(g, new THREE.CylinderGeometry(0.008, 0.008, rodH, 16), M.metal, [sx * w * 0.22, lift + h + rodH / 2, -d / 2 + 0.03]);
  }
  add(g, new RoundedBoxGeometry(w * 0.5, 0.03, 0.03, 3, 0.012), M.black, [0, lift + h + rodH, -d / 2 + 0.03]);
  add(g, new RoundedBoxGeometry(w * 0.2, 0.012, 0.032, 2, 0.005), accent, [0, lift + h + rodH + 0.016, -d / 2 + 0.03]);

  // Ruedas dobles 360°.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = sx * (w / 2 - 0.04);
      const z = sz * (d / 2 - 0.04);
      add(g, new RoundedBoxGeometry(0.05, 0.03, 0.05, 2, 0.01), M.black, [x, lift - 0.012, z]);
      for (const off of [-0.014, 0.014]) {
        add(g, new THREE.CylinderGeometry(wheel, wheel, 0.012, 24), M.black, [x + off, wheel, z], [0, 0, Math.PI / 2]);
        add(g, new THREE.CylinderGeometry(wheel * 0.45, wheel * 0.45, 0.014, 16), accent, [x + off, wheel, z], [0, 0, Math.PI / 2]);
      }
    }
  }
  return g;
}

/** Morral urbano: cuerpo blando, bolsillo frontal, cremalleras, tirantes y asa. */
function backpack() {
  const g = new THREE.Group();
  const w = 0.32, h = 0.46, d = 0.15, cy = h / 2;
  const body = mat("#ffc72c", { roughness: 0.75, name: "lona-amarilla" });

  add(g, new RoundedBoxGeometry(w, h, d, 5, 0.07), body, [0, cy, 0]);
  // Arco de la cremallera principal.
  add(g, new THREE.TorusGeometry(w * 0.42, 0.006, 8, 48, Math.PI), M.zipper, [0, cy + h * 0.08, d / 2 - 0.004]);
  // Bolsillo frontal.
  add(g, new RoundedBoxGeometry(w * 0.74, h * 0.38, 0.06, 3, 0.03), body, [0, cy - h * 0.2, d / 2 + 0.02]);
  add(g, new RoundedBoxGeometry(w * 0.66, 0.008, 0.01, 2, 0.003), M.zipper, [0, cy - h * 0.06, d / 2 + 0.05]);
  // Tirador rojo del bolsillo.
  add(g, new RoundedBoxGeometry(0.018, 0.04, 0.006, 2, 0.003), M.red, [w * 0.2, cy - h * 0.09, d / 2 + 0.054]);
  // Base reforzada.
  add(g, new RoundedBoxGeometry(w * 1.01, 0.05, d * 1.02, 4, 0.02), M.black, [0, 0.025, 0]);
  // Bolsillos laterales de malla.
  for (const sx of [-1, 1]) add(g, new RoundedBoxGeometry(0.03, h * 0.35, d * 0.8, 4, 0.012), M.black, [sx * (w / 2 + 0.008), cy - h * 0.22, 0]);
  // Asa superior.
  add(g, new THREE.TorusGeometry(0.035, 0.009, 10, 32, Math.PI), M.black, [0, h - 0.005, -0.01]);
  // Tirantes acolchados.
  for (const sx of [-1, 1]) {
    const strap = new THREE.TorusGeometry(h * 0.36, 0.014, 10, 40, Math.PI * 0.95);
    strap.scale(0.35, 1, 1);
    add(g, strap, M.black, [sx * w * 0.24, cy + 0.01, -d / 2 - 0.004], [0, Math.PI / 2, Math.PI / 2 + 0.05]);
  }
  // Panel trasero.
  add(g, new RoundedBoxGeometry(w * 0.86, h * 0.8, 0.02, 4, 0.01), M.black, [0, cy, -d / 2 - 0.002]);
  return g;
}

const pieces = {
  "cabina-rojo-bogota": hardShell({ w: 0.36, h: 0.55, d: 0.23, shell: mat("#d71920", { roughness: 0.28, name: "policarbonato-rojo" }), accent: M.yellow, ribs: 4 }),
  "bodega-negro-carbon": hardShell({ w: 0.48, h: 0.76, d: 0.3, shell: mat("#202022", { roughness: 0.3, name: "policarbonato-negro" }), accent: M.red, ribs: 5, horizontalRibs: true, wheel: 0.036 }),
  "morral-amarillo-senal": backpack(),
  "trolley-azul-andino": hardShell({ w: 0.33, h: 0.42, d: 0.2, shell: mat("#1d5fb8", { roughness: 0.32, name: "policarbonato-azul" }), accent: M.yellow, ribs: 3, wheel: 0.038 }),
};

const exporter = new GLTFExporter();
await mkdir(new URL("./models/", import.meta.url), { recursive: true });

for (const [name, group] of Object.entries(pieces)) {
  const scene = new THREE.Scene();
  group.name = name;
  scene.add(group);
  const glb = await exporter.parseAsync(scene, { binary: true });
  const out = new URL(`./models/${name}.glb`, import.meta.url);
  await writeFile(out, Buffer.from(glb));
  console.log(`✓ ${name}.glb (${(glb.byteLength / 1024).toFixed(0)} KB)`);
}
