/**
 * Atom 1.0 feed generator, the counterpart of `rss.ts`, without external dependencies.
 */
import { escapeXml } from './rss';

type AtomOptions = {
  title: string;
  site_url: string;
  /** The feed's own address, for the `self` link. */
  feed_url: string;
  author: string;
};

export type AtomEntry = {
  title: string;
  url: string;
  /** Stable id; defaults to `url`. */
  id?: string;
  published: Date | string;
  /** Last revision; defaults to `published`. */
  updated?: Date | string;
  summary?: string;
  enclosure?: { url: string };
};

const iso = (date: Date | string) => new Date(date).toISOString();
const isValidDate = (date: Date | string | undefined) => date === undefined || !Number.isNaN(new Date(date).getTime());

export function atomFeed(options: AtomOptions, allEntries: AtomEntry[]) {
  // Atom requires real timestamps; an entry with an unreadable date is left out rather than failing the whole feed.
  const entries = allEntries.filter((entry) => isValidDate(entry.published) && isValidDate(entry.updated));
  // A reduce instead of Math.max(...times), which fails beyond the engine's argument limit.
  const newest = entries.reduce((max, entry) => Math.max(max, new Date(entry.updated ?? entry.published).getTime()), 0);
  const feedUpdated = new Date(newest);

  const entriesXml = entries
    .map((entry) =>
      [
        '  <entry>',
        `    <title>${escapeXml(entry.title)}</title>`,
        `    <link href="${escapeXml(entry.url)}" />`,
        `    <id>${escapeXml(entry.id ?? entry.url)}</id>`,
        `    <published>${iso(entry.published)}</published>`,
        `    <updated>${iso(entry.updated ?? entry.published)}</updated>`,
        entry.summary ? `    <summary>${escapeXml(entry.summary)}</summary>` : '',
        entry.enclosure ? `    <link rel="enclosure" href="${escapeXml(entry.enclosure.url)}" />` : '',
        '  </entry>'
      ]
        .filter(Boolean)
        .join('\n')
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(options.title)}</title>
  <link href="${escapeXml(options.site_url)}" />
  <link rel="self" href="${escapeXml(options.feed_url)}" />
  <id>${escapeXml(options.site_url)}/</id>
  <updated>${feedUpdated.toISOString()}</updated>
  <author><name>${escapeXml(options.author)}</name></author>
${entriesXml}
</feed>`;
}
