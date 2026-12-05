import { createFileRoute } from '@tanstack/react-router';
import { Container } from '#/components/layout/Container';
import { PageHeader } from '#/components/layout/PageHeader';
import { Heading } from '#/components/content/Heading';
import { Link } from '#/components/ui/Link';

/** Profiles elsewhere. Mastodon keeps rel="me" here as well as in the document head, for profile verification. */
const profiles = [
  { platform: 'Bluesky', handle: '@vnglst.bsky.social', href: 'https://bsky.app/profile/vnglst.bsky.social' },
  {
    platform: 'Mastodon',
    handle: '@vnglst@hachyderm.io',
    href: 'https://hachyderm.io/@vnglst',
    rel: 'me noopener noreferrer'
  },
  { platform: 'GitHub', handle: 'vnglst', href: 'https://github.com/vnglst' },
  { platform: 'LinkedIn', handle: 'vangilst', href: 'https://www.linkedin.com/in/vangilst/' }
];

/** Both feeds carry new articles and photos; they differ only in format. */
const feeds = [
  { format: 'RSS', label: 'koenvangilst.nl/feed.xml', href: '/feed.xml' },
  { format: 'Atom', label: 'koenvangilst.nl/atom.xml', href: '/atom.xml' }
];

export const Route = createFileRoute('/elsewhere')({
  head: () => ({
    meta: [
      { title: 'Elsewhere | Koen van Gilst' },
      { name: 'description', content: 'Where to find Koen van Gilst on other sites.' }
    ],
    links: [{ rel: 'canonical', href: 'https://koenvangilst.nl/elsewhere' }]
  }),
  component: Elsewhere
});

function Elsewhere() {
  return (
    <Container>
      <PageHeader title="Elsewhere" />

      {/* Both sections share the homepage's two-column list: a label on the left, the link on the right. */}
      <section aria-labelledby="elsewhere-profiles">
        <Heading level={2} size={3} id="elsewhere-profiles" className="recent-heading">
          Profiles
        </Heading>
        <ul className="recent-list">
          {profiles.map(({ platform, handle, href, rel }) => (
            <li key={href} className="recent-entry">
              <span className="recent-date">{platform}</span>
              <Link className="recent-link" variant="plain" href={href} rel={rel}>
                {handle}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="elsewhere-subscribe">
        <Heading level={2} size={3} id="elsewhere-subscribe" className="recent-heading">
          Subscribe
        </Heading>
        <ul className="recent-list">
          {feeds.map(({ format, label, href }) => (
            <li key={href} className="recent-entry">
              <span className="recent-date">{format}</span>
              {/* Plain anchors: the feeds are server routes, not pages for the client router. */}
              <a className="plain-link recent-link" href={href}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p className="elsewhere-note">New articles and photos, in any feed reader.</p>
      </section>
    </Container>
  );
}
