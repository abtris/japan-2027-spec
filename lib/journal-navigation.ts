type Post = { date: string; publishedAt: string };
type Chapter = { id: string; date: string };

export function latestPublished<T extends Post>(posts: readonly T[]): T | undefined {
  return posts.reduce<T | undefined>((latest, post) =>
    !latest || Date.parse(post.publishedAt) > Date.parse(latest.publishedAt) ? post : latest, undefined);
}

// Each chapter covers dates up to (but not including) the next chapter.
export function postsByChapter<T extends Post>(chapters: readonly Chapter[], posts: readonly T[]) {
  const groups = new Map<string, T[]>();
  if (!chapters.length) return groups;
  const first = chapters[0].date;
  const last = chapters[chapters.length - 1].date;
  for (const post of posts) {
    if (post.date < first || post.date > last) continue;
    const chapter = chapters.findLast(({ date }) => date <= post.date);
    if (!chapter) continue;
    const group = groups.get(chapter.id) ?? [];
    group.push(post);
    groups.set(chapter.id, group);
  }
  return groups;
}
