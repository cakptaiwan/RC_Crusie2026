// @ts-check
import { defineConfig, envField } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import { sitemapLastmodPatchIntegration } from './src/integrations/sitemap-lastmod-patch.ts';
import { imageDimensionsIntegration } from './src/integrations/image-dimensions.ts';
import { communityDraftsIntegration } from './src/integrations/community-drafts.ts';
import { BRAND_SECTIONS_INDEXABLE } from './src/data/brand-nav.ts';

/** 品牌分區（BRAND_SECTIONS_INDEXABLE 為 false 時 noindex）不列入 sitemap */
const BRAND_SECTION_PREFIXES = [
  'https://royal-cruiser.com/guide/',
  'https://royal-cruiser.com/royal/',
  'https://royal-cruiser.com/princess/',
  /* 旅人手記的兩個頁面（stories、resources）與最新資訊分區 /news/（前綴涵蓋其底下分類頁；換版日跟分區一起由 BRAND_SECTIONS_INDEXABLE 打開） */
  'https://royal-cruiser.com/stories/',
  'https://royal-cruiser.com/news/',
  'https://royal-cruiser.com/resources/',
  /* 社群聲音分區 /community/（前綴涵蓋其底下分類頁；與其他分區一起由 BRAND_SECTIONS_INDEXABLE 打開） */
  'https://royal-cruiser.com/community/',
];

export default defineConfig({
  site: 'https://royal-cruiser.com',
  // 正式輸出是 directory（/page/index.html）。always 跟這個格式、以及
  // Cloudflare Pages 對 index.html 的 308 一致。never 會跟現有目錄輸出打架。
  trailingSlash: 'always',
  adapter: cloudflare(),
  env: {
    schema: {
      RESEND_API_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      CONTACT_TO_EMAIL: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
      CONTACT_FROM_EMAIL: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
    },
  },
  integrations: [
    tailwind({ applyBaseStyles: false }),
    // 站內搜尋頁、全部文章頁 noindex，不列入 sitemap
    sitemap({
      filter: (page) =>
        page !== 'https://royal-cruiser.com/search/' &&
        page !== 'https://royal-cruiser.com/posts/' &&
        (BRAND_SECTIONS_INDEXABLE || !BRAND_SECTION_PREFIXES.some((prefix) => page.startsWith(prefix))),
    }),
    sitemapLastmodPatchIntegration(),
    imageDimensionsIntegration(),
    /* 社群草稿預覽模式（INCLUDE_COMMUNITY_DRAFTS=1）的警示與 build 後檢查；模式關閉時不做任何事 */
    communityDraftsIntegration(),
  ],
  image: {
    /* Allow Astro Image to process external images from these hosts at build time */
    remotePatterns: [
      { protocol: 'https', hostname: 'images.pexels.com' },
      { protocol: 'https', hostname: '**.amazonaws.com' },   /* Notion asset CDN */
      { protocol: 'https', hostname: '**.notion.so' },
      { protocol: 'https', hostname: 'res.cloudinary.com' }, /* Cloudinary 圖床 */
    ],
  },
});
