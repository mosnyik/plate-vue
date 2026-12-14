#!/usr/bin/env node
// Writes tiny placeholder GLBs to public/models/ so the 3D/AR flow works before real
// scans exist. Each "dish" is a stack of coloured cylinders at roughly real-world size
// (glTF units are metres, and AR shows models at 1:1 scale).
//
// Usage: node scripts/generate-placeholder-models.mjs
import { mkdir } from "node:fs/promises";
import { Document, NodeIO } from "@gltf-transform/core";

const SEGMENTS = 32;

/** Closed cylinder geometry centred on the Y axis, base at y0. */
function cylinder(radiusBottom, radiusTop, height, y0) {
  const pos = [];
  const nrm = [];
  const idx = [];
  const slope = (radiusBottom - radiusTop) / height;
  // side
  for (let i = 0; i <= SEGMENTS; i++) {
    const a = (i / SEGMENTS) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const len = Math.hypot(1, slope);
    pos.push(radiusBottom * c, y0, radiusBottom * s, radiusTop * c, y0 + height, radiusTop * s);
    nrm.push(c / len, slope / len, s / len, c / len, slope / len, s / len);
  }
  for (let i = 0; i < SEGMENTS; i++) {
    const b = i * 2;
    idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
  }
  // caps
  for (const [y, r, ny] of [
    [y0, radiusBottom, -1],
    [y0 + height, radiusTop, 1],
  ]) {
    const centre = pos.length / 3;
    pos.push(0, y, 0);
    nrm.push(0, ny, 0);
    for (let i = 0; i <= SEGMENTS; i++) {
      const a = (i / SEGMENTS) * Math.PI * 2;
      pos.push(r * Math.cos(a), y, r * Math.sin(a));
      nrm.push(0, ny, 0);
    }
    for (let i = 0; i < SEGMENTS; i++) {
      const a = centre + 1 + i;
      if (ny > 0) idx.push(centre, a + 1, a);
      else idx.push(centre, a, a + 1);
    }
  }
  return { pos, nrm, idx };
}

function hex(color) {
  const n = parseInt(color.slice(1), 16);
  // sRGB → linear, as glTF baseColorFactor is linear
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .concat(1);
}

/** layers: [radiusBottom, radiusTop, height, colour] stacked bottom-up. */
function buildModel(name, layers) {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const mesh = doc.createMesh(name);
  let y = 0;
  for (const [rb, rt, h, color] of layers) {
    const g = cylinder(rb, rt, h, y);
    y += h;
    const prim = doc
      .createPrimitive()
      .setAttribute(
        "POSITION",
        doc.createAccessor().setType("VEC3").setArray(new Float32Array(g.pos)).setBuffer(buffer),
      )
      .setAttribute(
        "NORMAL",
        doc.createAccessor().setType("VEC3").setArray(new Float32Array(g.nrm)).setBuffer(buffer),
      )
      .setIndices(
        doc.createAccessor().setType("SCALAR").setArray(new Uint16Array(g.idx)).setBuffer(buffer),
      )
      .setMaterial(
        doc.createMaterial().setBaseColorFactor(hex(color)).setRoughnessFactor(0.7).setMetallicFactor(0),
      );
    mesh.addPrimitive(prim);
  }
  const node = doc.createNode(name).setMesh(mesh);
  doc.createScene(name).addChild(node);
  return doc;
}

const models = {
  // ~11 cm wide, ~8 cm tall
  burger: [
    [0.052, 0.055, 0.02, "#d08a3c"], // bottom bun
    [0.056, 0.056, 0.012, "#5a3520"], // patty
    [0.058, 0.058, 0.004, "#f2b705"], // cheese
    [0.057, 0.057, 0.006, "#4caf50"], // lettuce
    [0.055, 0.035, 0.035, "#d9953f"], // top bun
  ],
  // tall glass ~18 cm
  milkshake: [
    [0.03, 0.04, 0.15, "#f6e7c8"], // shake in glass
    [0.04, 0.025, 0.03, "#ffffff"], // whipped cream
    [0.004, 0.004, 0.05, "#e53935"], // straw
  ],
  // cup on saucer ~7 cm
  "arabian-tea": [
    [0.07, 0.075, 0.006, "#f5f5f5"], // saucer
    [0.03, 0.042, 0.06, "#c58b4e"], // tea cup
  ],
};

await mkdir("public/models", { recursive: true });
const io = new NodeIO();
for (const [name, layers] of Object.entries(models)) {
  const file = `public/models/${name}.glb`;
  await io.write(file, buildModel(name, layers));
  console.log(`wrote ${file}`);
}
