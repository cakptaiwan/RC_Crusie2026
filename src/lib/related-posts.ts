import type { Post } from './notion';
import { topicClusters } from '../data/topic-clusters';

const normalizeId = (id: string) => id.replace(/-/g, '').toLowerCase();

/**
 * 文末相關文章：像書店店員推薦「同一櫃」的書。
 * 1. 主題群組（topic-clusters.ts）：從本篇在群組中的下一篇開始輪流挑，避免整組都只推前幾篇；
 *    同時在多個群組時，各群組輪流各挑一篇。
 * 2. 不足時補「同品牌＋同新分類」最新文章。
 * 3. 再不足補「同舊分類（Subpage）」最新文章（原本的做法）。
 */
export function getRelatedPosts(post: Post, allPosts: Post[], limit = 3): Post[] {
  const byId = new Map(allPosts.map((p) => [normalizeId(p.id), p]));
  const selfId = normalizeId(post.id);
  const picked: Post[] = [];
  const pickedIds = new Set<string>([selfId]);
  const add = (p: Post | undefined) => {
    if (!p || picked.length >= limit) return;
    const id = normalizeId(p.id);
    if (pickedIds.has(id)) return;
    pickedIds.add(id);
    picked.push(p);
  };

  const queues = topicClusters
    .map((cluster) => cluster.postIds.map(normalizeId))
    .filter((ids) => ids.includes(selfId))
    .map((ids) => {
      const start = ids.indexOf(selfId);
      return [...ids.slice(start + 1), ...ids.slice(0, start)].map((id) => byId.get(id)).filter((p): p is Post => !!p);
    });
  while (picked.length < limit && queues.some((q) => q.length > 0)) {
    for (const q of queues) add(q.shift());
  }

  if (post.brand && post.newCategory) {
    for (const p of allPosts) {
      if (p.brand === post.brand && p.newCategory === post.newCategory) add(p);
    }
  }
  for (const p of allPosts) {
    if (p.category === post.category) add(p);
  }
  return picked;
}
