import { createFileRoute } from '@tanstack/react-router';

import { atomFeed } from '#/lib/atom';
import { getFeedItems } from '#/lib/feed-items';

export const Route = createFileRoute('/atom.xml')({
  server: {
    handlers: {
      GET: async () => {
        const xml = atomFeed(
          {
            title: 'Koen van Gilst',
            site_url: 'https://koenvangilst.nl',
            feed_url: 'https://koenvangilst.nl/atom.xml',
            author: 'Koen van Gilst'
          },
          await getFeedItems()
        );

        return new Response(xml, {
          headers: {
            'Content-Type': 'application/atom+xml; charset=utf-8',
            'Cache-Control': 'public, max-age=86400'
          }
        });
      }
    }
  }
});
