#!/usr/bin/env node
// One QR code per restaurant, pointing at /r/<slug>. Print it once and put the same
// code on every table, the door and the counter.
//
// Usage: node scripts/generate-qr.mjs <slug> <baseUrl> [outDir]
//   e.g. node scripts/generate-qr.mjs demo-grill https://menu.example.com
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";

const [slug, baseUrl, outDir = "qr"] = process.argv.slice(2);
if (!slug || !baseUrl) {
  console.error("Usage: node scripts/generate-qr.mjs <slug> <baseUrl> [outDir]");
  process.exit(1);
}

const url = new URL(`/r/${encodeURIComponent(slug)}`, baseUrl);
url.searchParams.set("src", "qr"); // lets analytics tell QR scans from shared links
const text = url.toString();
const options = { errorCorrectionLevel: "M", margin: 2 };

await mkdir(outDir, { recursive: true });
const pngPath = path.join(outDir, `${slug}.png`);
const svgPath = path.join(outDir, `${slug}.svg`);
await QRCode.toFile(pngPath, text, { ...options, type: "png", width: 1024 });
await writeFile(svgPath, await QRCode.toString(text, { ...options, type: "svg" }));

console.log(`QR for ${text}\n  ${pngPath}\n  ${svgPath}`);
