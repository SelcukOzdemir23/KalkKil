#!/usr/bin/env node
/**
 * Ekrandaki dokunulabilir öğelerin en az 48 × 48 dp olduğunu denetler (anayasa VII, SC-005).
 *
 * Bağlı cihazın o anki ekranını `uiautomator dump` ile alır, yoğunluğu `wm density`
 * ile okur ve tıklanabilir her düğümün sınırlarını dp'ye çevirir. 48 dp'den küçük
 * öğe varsa listeler ve 1 ile çıkar.
 *
 * Kullanım: node tools/check-touch-targets.mjs [--serial emulator-5554] [--all-packages]
 */
import {execFileSync} from 'node:child_process';

const MIN_DP = 48;
const PACKAGE = 'com.kalkkil';

const args = process.argv.slice(2);
const serialIndex = args.indexOf('--serial');
const serial = serialIndex >= 0 ? args[serialIndex + 1] : process.env.ANDROID_SERIAL;
const allPackages = args.includes('--all-packages');

function adb(...cmd) {
  const base = serial ? ['-s', serial] : [];
  return execFileSync('adb', [...base, ...cmd], {encoding: 'utf8'});
}

function density() {
  const out = adb('shell', 'wm', 'density');
  const override = /Override density: (\d+)/.exec(out);
  const physical = /Physical density: (\d+)/.exec(out);
  const value = Number((override ?? physical)?.[1]);
  if (!value) {
    throw new Error(`Yoğunluk okunamadı: ${out.trim()}`);
  }
  return value / 160;
}

function dump() {
  adb('shell', 'uiautomator', 'dump', '/sdcard/kalkkil-touch.xml');
  return adb('shell', 'cat', '/sdcard/kalkkil-touch.xml');
}

function attr(node, name) {
  const match = new RegExp(`${name}="([^"]*)"`).exec(node);
  return match ? match[1] : '';
}

const scale = density();
const xml = dump();
const nodes = xml.match(/<node [^>]*>/g) ?? [];
const small = [];
let checked = 0;

for (const node of nodes) {
  if (attr(node, 'clickable') !== 'true') {
    continue;
  }
  if (!allPackages && attr(node, 'package') !== PACKAGE) {
    continue;
  }
  const bounds = /\[(\d+),(\d+)\]\[(\d+),(\d+)\]/.exec(attr(node, 'bounds'));
  if (!bounds) {
    continue;
  }
  checked += 1;
  const [x1, y1, x2, y2] = bounds.slice(1).map(Number);
  const w = (x2 - x1) / scale;
  const h = (y2 - y1) / scale;
  if (w < MIN_DP || h < MIN_DP) {
    const label = attr(node, 'content-desc') || attr(node, 'text') || attr(node, 'class');
    small.push(`${w.toFixed(0)}×${h.toFixed(0)} dp  ${label}  ${attr(node, 'bounds')}`);
  }
}

console.log(`Yoğunluk ${scale.toFixed(2)}x, ${checked} dokunulabilir öğe denetlendi.`);
if (checked === 0) {
  console.log(`Ekranda ${PACKAGE} öğesi yok: uygulamayı öne getirip tekrar çalıştır.`);
  process.exit(2);
}
if (small.length > 0) {
  console.log(`${MIN_DP} dp'den küçük ${small.length} öğe:`);
  for (const line of small) {
    console.log(`  ${line}`);
  }
  process.exit(1);
}
console.log(`Hepsi en az ${MIN_DP} × ${MIN_DP} dp.`);
