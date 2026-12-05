import { Link } from '#/components/ui/Link';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const commitHash = import.meta.env.VITE_COMMIT_HASH as string | undefined;
  // Local builds without git history report 'unknown'; link to the repository itself then.
  const knownCommit = commitHash && commitHash !== 'unknown' ? commitHash : undefined;
  const sourceUrl = `https://github.com/vnglst/koenvangilst.nl${knownCommit ? `/tree/${knownCommit}` : ''}`;

  return (
    <footer className="site-footer">
      {/* The copyright links to the source of this build; the commit only shows on hover, but stays in the HTML for deploy checks. */}
      <Link
        variant="plain"
        externalIndicator={false}
        href={sourceUrl}
        title={knownCommit ? `Source code, commit ${knownCommit.substring(0, 7)}` : 'Source code'}
      >
        © {currentYear} Koen van Gilst
      </Link>
      <div className="site-footer-links">
        <Link href="/elsewhere" variant="plain">
          Elsewhere
        </Link>
        {/* Plain anchors: the feeds are server routes, not pages for the client router. */}
        <a href="/feed.xml" className="plain-link">
          RSS
        </a>
        <a href="/atom.xml" className="plain-link">
          Atom
        </a>
      </div>
    </footer>
  );
}
