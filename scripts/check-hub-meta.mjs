#!/usr/bin/env node
/**
 * 作業單 07：檢查中樞頁 meta description 長度（70–110 字，以 [...str].length 計）。
 *
 * 用法：
 *   node scripts/check-hub-meta.mjs dist                       # 讀建置結果 dist/<path>/index.html
 *   node scripts/check-hub-meta.mjs https://<預覽或正式網域>     # 逐頁抓線上 HTML
 *
 * 檢查：meta description 與 og:description 相同、長度 70–110；列出每頁字數與內容。
 * 只檢查 sitemap 會列的中樞頁（下面清單）；dist 沒產生的頁（文章數未達門檻）標 SKIP。
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const HUB_PATHS = [
  '/guide/', '/guide/newbie/', '/guide/booking/', '/guide/prep/', '/guide/ports/', '/guide/smart-spending/',
  '/royal/', '/royal/fleet/', '/royal/onboard/', '/royal/dining/', '/royal/pricing/', '/royal/routes/',
  '/princess/', '/princess/fleet/', '/princess/onboard/', '/princess/dining/', '/princess/pricing/', '/princess/routes/',
  '/news/', '/news/general/', '/news/royal/', '/news/princess/',
  '/community/', '/community/royal/', '/community/princess/', '/community/general/',
  '/stories/', '/resources/',
];
const MIN = 70;
const MAX = 110;

const target = process.argv[2];
if (!target) {
  console.error('用法：node scripts/check-hub-meta.mjs <dist 目錄 或 https://網域>');
  process.exit(2);
}
const isUrl = /^https?:\/\//.test(target);

function decode(s) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}
function metaContent(html, attr, name) {
  const re = new RegExp(`<meta[^>]*${attr}=["']${name}["'][^>]*>`, 'i');
  const tag = html.match(re)?.[0];
  if (!tag) return null;
  const c = tag.match(/content=["']([^"']*)["']/i)?.[1];
  return c == null ? null : decode(c);
}

async function load(path) {
  if (isUrl) {
    const res = await fetch(new URL(path, target), { redirect: 'follow' });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`${path} HTTP ${res.status}`);
    return await res.text();
  }
  try {
    return await readFile(join(target, path, 'index.html'), 'utf8');
  } catch {
    return null;
  }
}

let fail = 0;
let checked = 0;
for (const path of HUB_PATHS) {
  const html = await load(path);
  if (html == null) {
    console.log(`SKIP\t${path}\t（沒有這頁）`);
    continue;
  }
  checked++;
  const desc = metaContent(html, 'name', 'description');
  const og = metaContent(html, 'property', 'og:description');
  const n = desc == null ? 0 : [...desc].length;
  const problems = [];
  if (desc == null) problems.push('沒有 meta description');
  else if (n < MIN || n > MAX) problems.push(`字數 ${n} 不在 ${MIN}–${MAX}`);
  if (og !== desc) problems.push('og:description 與 meta description 不同');
  if (problems.length) fail++;
  console.log(`${problems.length ? 'FAIL' : 'PASS'}\t${path}\t${n}\t${desc ?? ''}${problems.length ? `\t← ${problems.join('；')}` : ''}`);
}
console.log(`\n檢查 ${checked} 頁，失敗 ${fail} 頁`);
process.exit(fail || checked === 0 ? 1 : 0);
