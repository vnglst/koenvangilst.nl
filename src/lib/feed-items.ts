import { getPosts } from '#/cms/posts-server';
import { getPhotos } from '#/lib/photos';

const SITE_URL = 'https://koenvangilst.nl';

export type FeedItem = {
  title: string;
  url: string;
  id: string;
  published: string;
  summary: string;
  enclosure?: { url: string };
};

/** The posts and photos shared by the RSS and Atom feeds. */
export async function getFeedItems(): Promise<FeedItem[]> {
  const photosPromise = getPhotos();
  const posts = getPosts();
  const photos = await photosPromise;

  const postItems = posts.map((post): FeedItem => {
    const local = post.url?.startsWith('/') ? post.url : undefined;
    return {
      title: post.title,
      url: `${SITE_URL}${local ?? `/articles/${post.slug}`}`,
      // Articles used to live under /lab; keep their old link as the id so readers don't see them as new.
      id: `${SITE_URL}${local ?? `/lab/${post.slug}`}`,
      published: post.publishedAt,
      summary: post.summary
    };
  });

  const photoItems = photos.map((photo): FeedItem => {
    const url = `${SITE_URL}/photography/${photo.id}`;
    return {
      title: `Photo: ${photo.location ?? 'Unknown'}`,
      url,
      id: url,
      summary: `A photograph taken in ${photo.location ?? 'an unknown location'}`,
      published: photo.createdAt ?? new Date().toISOString(),
      enclosure: { url: new URL(photo.src, SITE_URL).toString() }
    };
  });

  return [...postItems, ...photoItems];
}
