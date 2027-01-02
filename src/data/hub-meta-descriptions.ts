/**
 * 中樞頁（分區首頁、分類頁、固定內容頁）的 meta description／og:description 專用文字，以頁面路徑為鍵。
 * 作業單 07（2027-01）：meta 補到 70–110 字，帶該頁關鍵字；只影響 meta，頁面可見導言不變。
 * 有老大定稿長導言、且長度落在 70–110 字的頁面，直接沿用長導言；其餘為另寫的 meta 文字。
 * 沒列在這裡的頁面，照舊用導言第一句（categoryMetaDescription）。
 */
import { brandCategoryLongIntros } from './brand-category-intros';

export const hubMetaDescriptions: Readonly<Record<string, string>> = {
  /* 分區首頁 */
  '/guide/':
    '第一次搭郵輪不知道從哪開始？郵輪學堂整理不分品牌都用得上的基本功，從新手入門、訂票選艙、行前準備、港口攻略到小費與船上消費，出發前照著讀一遍就上手。',
  '/princess/':
    '公主郵輪的死忠粉，把船隊、艙房、餐廳與航線一次整理好，讓你上船只管優雅地慢慢享受。想比較不同郵輪品牌、或正在考慮公主的你，先來坐一下，慢慢逛，功課我先替你做好。',
  '/news/':
    '彙整皇家加勒比、公主郵輪與郵輪產業的最新消息，新船、航線部署、政策與價格變動，官方新聞稿都整理成中文重點，並說明對台港星馬旅客的實際影響，讓你出發前心裡有數。',
  '/community/':
    '各地郵輪旅客在網路社群分享的真實經驗與意見，整理成中文重點。正反看法都收錄，從特色餐廳值不值得到船上體驗，幫你在訂票或加購前多一分參考，出發前先聽聽過來人怎麼說。',

  /* 郵輪學堂分類：沿用長導言 */
  '/guide/newbie/': brandCategoryLongIntros['guide/newbie'],
  '/guide/booking/': brandCategoryLongIntros['guide/booking'],
  '/guide/prep/': brandCategoryLongIntros['guide/prep'],
  '/guide/ports/': brandCategoryLongIntros['guide/ports'],
  '/guide/smart-spending/': brandCategoryLongIntros['guide/smart-spending'],

  /* 皇家旅人分類 */
  '/royal/fleet/': brandCategoryLongIntros['royal/fleet'],
  '/royal/onboard/': brandCategoryLongIntros['royal/onboard'],
  '/royal/dining/': brandCategoryLongIntros['royal/dining'],
  '/royal/pricing/': brandCategoryLongIntros['royal/pricing'],
  '/royal/routes/':
    '航線與船隻部署會隨季節調整，想找離你最近的那一班，得先知道哪艘船開到哪裡。這裡整理皇家加勒比在東南亞、東北亞、阿拉斯加、歐洲與澳洲的航線與母港部署，規劃行程前先掌握動向。',

  /* 公主旅人分類 */
  '/princess/fleet/':
    '公主郵輪的船隊各有不同的規模與特色，選船前最需要知道的是哪艘適合誰。這裡整理各船介紹、甲板樓層導覽與評分比較，想比較不同品牌的你可以從這裡開始。',
  '/princess/onboard/':
    '白天玩什麼、晚上看什麼，是登船前最容易被忽略的功課。這裡整理公主郵輪船上的活動、表演與設施，以及資深旅客私藏的實用細節與實際體驗，幫你把每一天安排得更順。',
  '/princess/dining/':
    '主餐廳、自助餐到特色餐廳，船上的吃法會影響整趟旅程的花費與滿意度。這裡整理公主郵輪哪些餐點免費、哪些要加價，也包含客房送餐怎麼點，吃之前先看一遍。',
  '/princess/pricing/':
    '套餐、優惠與各種額外費用，是訂票後最容易超支的地方。這裡整理公主郵輪 Premier 與 Plus 套裝方案、Wi-Fi 上網方案與艙房選擇，幫你算清楚整趟旅程的總花費。',
  '/princess/routes/':
    '航線與船隻部署會隨季節調整，想找離你最近的那一班，得先知道哪艘船開到哪裡。這裡整理公主郵輪在亞洲與各地的航線與母港部署消息，規劃行程前先掌握動向。',

  /* 最新資訊分類 */
  '/news/general/': brandCategoryLongIntros['news/general'],
  '/news/royal/':
    '皇家加勒比的官方新聞稿與業界動態，每則都整理成中文重點，涵蓋新船、航線部署、母港航季與財報消息。不只翻譯，也說明對台港星馬旅客的實際影響，訂票前先掃一眼。',
  '/news/princess/':
    '公主郵輪的官方新聞稿與業界動態，每則都整理成中文重點，涵蓋新船、航線部署與政策變動。不只翻譯，也說明對台港星馬旅客的實際影響，訂票前先掃一眼。',

  /* 社群聲音分類 */
  '/community/royal/':
    '皇家加勒比旅客在網路社群的經驗分享與正反意見，整理成中文重點。從船上設施、餐廳到套餐值不值得，都能找到過來人的真實評價，訂票或加購前先看一遍。',
  '/community/princess/':
    '公主郵輪旅客在網路社群的經驗分享與正反意見，整理成中文重點。從特色餐廳值不值得到船上各項體驗，都能找到過來人的真實評價，訂票或加購前先看一遍。',
  '/community/general/':
    '不分品牌的郵輪話題，彙整網路社群旅客的經驗與正反意見，整理成中文重點。從選船、訂票到船上生活，出發前先聽聽過來人怎麼說，幫你少踩雷、少花冤枉錢。',

  /* 旅人手記（固定內容頁） */
  '/stories/':
    '一位台灣郵輪旅人從第一次搭皇家加勒比東南亞航線開始愛上郵輪，分享為什麼中文郵輪資訊這麼零散，以及郵輪旅人網站如何結合英文資料、親身經驗與社群心得整理內容，和未來的長期目標。',
  '/resources/':
    '規劃郵輪旅程時用得到的網站與工具都整理在這裡，包括皇家加勒比官方網站、郵輪論壇與社群、比價訂票平台、甲板圖與船位追蹤工具，以及影音評測頻道，幫你少走冤枉路。',
};
