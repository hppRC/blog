import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export const posts = (await getCollection('posts')).sort((a, b) => +b.data.date - +a.data.date);

export const tagSlug = (tag: string) => tag.toLowerCase().replaceAll(' ', '-');

export const tags = [...new Set(posts.flatMap((p) => p.data.tags.map(tagSlug)))];

export const formatDate = (date: Date) => date.toISOString().slice(0, 10).replaceAll('-', '/');

export const excerpt = (post: Post) => {
  const text = post
    .body!.replace(/```[\s\S]*?```|<blockquote[\s\S]*?<\/blockquote>|<[^>]+>|!\[.*?\]\(.*?\)|^#+ /gm, '')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/[`*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return `${text.slice(0, 200)}...`;
};
