import { describe, expect, it } from 'vitest';

import { atomFeed } from './atom';

const options = {
  title: 'Test & Feed',
  site_url: 'https://example.com',
  feed_url: 'https://example.com/atom.xml',
  author: 'Someone'
};

describe('atomFeed', () => {
  it('writes the feed header with its newest update', () => {
    const xml = atomFeed(options, [
      { title: 'Old', url: 'https://example.com/old', published: '2024-01-01', updated: '2026-12-01' },
      { title: 'New', url: 'https://example.com/new', published: '2026-11-01' }
    ]);
    expect(xml).toContain('<feed xmlns="http://www.w3.org/2005/Atom">');
    expect(xml).toContain('<title>Test &amp; Feed</title>');
    expect(xml).toContain('<link rel="self" href="https://example.com/atom.xml" />');
    expect(xml).toContain('<updated>2026-12-01T00:00:00.000Z</updated>\n  <author>');
  });

  it('writes entries with ids, dates, summaries and enclosures', () => {
    const xml = atomFeed(options, [
      {
        title: 'A <post>',
        url: 'https://example.com/a',
        id: 'https://example.com/lab/a',
        published: '2026-11-01',
        summary: 'About "a"',
        enclosure: { url: 'https://example.com/a.jpg' }
      }
    ]);
    expect(xml).toContain('<title>A &lt;post&gt;</title>');
    expect(xml).toContain('<id>https://example.com/lab/a</id>');
    expect(xml).toContain('<published>2026-11-01T00:00:00.000Z</published>');
    expect(xml).toContain('<updated>2026-11-01T00:00:00.000Z</updated>');
    expect(xml).toContain('<summary>About &quot;a&quot;</summary>');
    expect(xml).toContain('<link rel="enclosure" href="https://example.com/a.jpg" />');
  });

  it('leaves out entries with an unreadable date instead of failing', () => {
    const xml = atomFeed(options, [
      { title: 'Good', url: 'https://example.com/good', published: '2026-11-01' },
      { title: 'Bad', url: 'https://example.com/bad', published: 'not-recorded' }
    ]);
    expect(xml).toContain('<title>Good</title>');
    expect(xml).not.toContain('<title>Bad</title>');
    expect(xml).toContain('<updated>2026-11-01T00:00:00.000Z</updated>\n  <author>');
  });
});
