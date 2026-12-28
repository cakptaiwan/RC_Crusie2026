import { sanitizeBodyHtml } from './sanitize-body';
import { optimizeCloudinaryInHtml } from './cloudinary-image';
import { enrichBodyImageAlts } from './seo/body-image-alt';

/** 純數字儲存格：可帶貨幣符號、千分位、小數、百分比；空格與「—」視為無資料 */
const NUM_CELL = /^(?:約\s*)?(?:NT\$|US\$|HK\$|S\$|[$€£¥])?\s*\d[\d,]*(?:\.\d+)?\s*%?$/;
const EMPTY_CELL = /^[-–—]?$/;
/** 以數字開頭但帶文字說明的儲存格，例：5（並列） */
const MIXED_CELL = /^\d[\d,.]*\s*[（(]/;

/**
 * 表格數字對齊：整欄都是純數字的欄位，表頭與儲存格加 .num（靠右）。
 * 同一張表只要有任一欄數字夾帶說明（例：5（並列）），整張表維持靠左，避免同表兩種對齊。
 */
export function markNumericColumns(html: string): string {
  return html.replace(/<table class="tbl[^"]*">[\s\S]*?<\/table>/gi, (table) => {
    const rows = [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((row) =>
      [...row[1].matchAll(/<td class="td">([\s\S]*?)<\/td>/gi)].map((cell) =>
        cell[1].replace(/<[^>]+>/g, '').replace(/&nbsp;|\u200b/g, ' ').trim()
      )
    );
    const body = rows.filter((cells) => cells.length > 0);
    if (body.length < 2 || body.some((cells) => cells.some((c) => MIXED_CELL.test(c)))) return table;
    const numeric = body[0].map(
      (_, col) =>
        body.every((cells) => NUM_CELL.test(cells[col] ?? '') || EMPTY_CELL.test(cells[col] ?? '')) &&
        body.some((cells) => NUM_CELL.test(cells[col] ?? ''))
    );
    if (!numeric.some(Boolean)) return table;
    return table.replace(/<tr[^>]*>[\s\S]*?<\/tr>/gi, (row) => {
      let col = 0;
      return row.replace(/<t([hd]) class="t[hd]">/gi, (tag, kind) =>
        numeric[col++] ? `<t${kind} class="t${kind} num">` : tag
      );
    });
  });
}

/**
 * Notion Block（marked HTML）→ design handoff 文章內文 class 對應層。
 *
 * | Notion / marked 輸出        | design handoff class     | 備註 |
 * |-----------------------------|--------------------------|------|
 * | callout (.notion-callout)   | .kbox / .kh / .kul/.kli  | KEY POINTS 摘要框 |
 * | heading_2                   | .bh2                     | 章節大標（與內文同 Noto Sans TC） |
 * | heading_3                   | .bh3                     | 小節標（縮小版 bh2） |
 * | paragraph                   | .abody 內 <p>            | 沿用既有行距/色 |
 * | bulleted_list_item          | .kul / .kli              | 與 callout 清單共用 |
 * | numbered_list_item          | .abody 內 <ol><li>       | 設計稿無專用 class |
 * | quote / blockquote          | .tip                     | 淺底引言框 |
 * | table                       | .tbl / .th / .td         | 設計稿表格 |
 * | image                       | .abody 內 <img>          | 無專用 wrapper |
 * | divider (hr)                | .abody 內 <hr>           | 無專用樣式 |
 * | code / pre                  | 原樣保留                 | 設計稿無範例，不新增樣式 |
 * | link                        | .abody 內 <a>            | 沿用連結色 |
 */
export function mapArticleBodyHtml(rawHtml: string, articleTitle = ''): string {
  const html = sanitizeBodyHtml(rawHtml);
  if (!html) return '';

  let out = html;

  // callout → kbox（本文重點）
  out = out.replace(
    /<div class="notion-callout[^"]*">[\s\S]*?<span class="callout-icon">[^<]*<\/span>\s*<div class="callout-content">([\s\S]*?)<\/div>\s*<\/div>/gi,
    (_match, content: string) => {
      let kh = '本文重點 · KEY POINTS';
      const strongMatch = content.match(/<strong>([^<]*)<\/strong>/);
      if (strongMatch) {
        const title = strongMatch[1].replace(/^📌\s*/, '').trim();
        kh = title.includes('KEY') ? title : `${title} · KEY POINTS`;
      }
      const listMatch = content.match(/<ul>([\s\S]*?)<\/ul>/);
      const listHtml = listMatch
        ? `<ul class="kul">${listMatch[1].replace(/<li>/g, '<li class="kli">')}</ul>`
        : '';
      const textOnly = content
        .replace(/<strong>[^<]*<\/strong>/g, '')
        .replace(/<ul>[\s\S]*?<\/ul>/g, '')
        .trim();
      const extra = textOnly ? `<p>${textOnly}</p>` : '';
      return `<div class="kbox rev"><div class="kh">${kh}</div>${listHtml}${extra}</div>`;
    },
  );

  // table
  out = out.replace(/<table(\s[^>]*)?>/gi, '<table class="tbl rev">');
  out = out.replace(/<th(\s[^>]*)?>/gi, '<th class="th">');
  out = out.replace(/<td(\s[^>]*)?>/gi, '<td class="td">');
  out = out.replace(/<table class="tbl rev">/gi, '<div class="tbl-scroll rev"><table class="tbl rev">');
  out = out.replace(/<\/table>/gi, '</table></div>');

  out = markNumericColumns(out);

  // quote → tip
  out = out.replace(/<blockquote(\s[^>]*)?>([\s\S]*?)<\/blockquote>/gi, '<div class="tip rev">$2</div>');

  // headings
  out = out.replace(/<h2(\s[^>]*)?>/gi, '<h2 class="bh2 rev rev-l">');
  out = out.replace(/<h3(\s[^>]*)?>/gi, '<h3 class="bh3">');

  // lists（callout 內已處理 .kul/.kli，其餘 ul/li 補 class）
  out = out.replace(/<ul(\s[^>]*)?>/gi, (tag) => (tag.includes('class=') ? tag : '<ul class="kul">'));
  out = out.replace(/<li(?![^>]*class=)/gi, '<li class="kli"');

  out = optimizeCloudinaryInHtml(out, 800);
  out = out.replace(/<img(?![^>]*\bloading=)/gi, '<img loading="lazy"');

  if (articleTitle) {
    out = enrichBodyImageAlts(out, articleTitle);
  }

  return out;
}

/** 計算文章正文 heading_2 數量（Notion body HTML） */
export function countArticleHeading2(rawHtml: string): number {
  if (!rawHtml) return 0;
  const html = sanitizeBodyHtml(rawHtml);
  return (html.match(/<h2[\s>]/gi) ?? []).length;
}

/** 依字數估算閱讀時間（約 400 字/分鐘） */
export function estimateReadMinutes(excerpt: string, bodyHtml: string): number {
  const plain = `${excerpt} ${bodyHtml.replace(/<[^>]+>/g, ' ')}`.replace(/\s+/g, ' ').trim();
  return Math.max(1, Math.round(plain.length / 400));
}
