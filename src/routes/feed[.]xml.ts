import { createFileRoute } from '@tanstack/react-router';

import { getFeedItems } from '#/lib/feed-items';
import { RSS } from '#/lib/rss';

export const Route = createFileRoute('/feed.xml')({
  server: {
    handlers: {
      GET: async () => {
        const feed = new RSS({
          title: 'Koen van Gilst',
          site_url: 'https://koenvangilst.nl'
        });

        for (const item of await getFeedItems()) {
          feed.item({
            title: item.title,
            url: item.url,
            guid: item.id,
            date: item.published,
            description: item.summary,
            enclosure: item.enclosure
          });
        }

        return new Response(feed.xml({ indent: true }), {
          headers: {
            'Content-Type': 'application/rss+xml; charset=utf-8',
            'Cache-Control': 'public, max-age=86400'
          }
        });
      }
    }
  }
});
