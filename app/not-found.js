import { ClickSound, SoundToggle, ThemeToggle } from '@/components/comic-chrome';
import { ArrowIcon } from '@/components/icons';
import { SiteFooter } from '@/components/site-chrome';
import { profile, siteUrl, travelUrl } from '@/data/profile';

// The 404 for BOTH sites. Next renders this one file for any unknown address, including the travel
// host's: its city and state pages set dynamicParams = false, so a wrong slug never reaches a
// not-found.js under app/travel.
//
// So it can't tell which site it's on, and doesn't need to. '/' is the portfolio on one host and the
// map on the other; every other link is absolute. No PortfolioShell here, because its nav links
// (/about, /projects) don't exist on the travel host. Plain <a> rather than next/link, since most of
// these leave the site.
//
// Next also sends this file along with every page, so keep it small.
export const metadata = {
  title: 'Page not found',
  description: 'There is no page at this address.',
  robots: { index: false }, // Next adds noindex too, but the layout's 'index, follow' would sit beside it
  alternates: { canonical: null }, // the layout's '/' would call this page a copy of the home page
};

const links = [
  { href: siteUrl, label: 'Portfolio' },
  { href: `${siteUrl}/projects`, label: 'Projects' },
  { href: travelUrl, label: 'Travel map' },
  { href: `${travelUrl}/india`, label: 'India by state' },
];

export default function NotFound() {
  return (
    <div className="site">
      <ClickSound />
      <header className="top-nav">
        <a href="/" className="brand-mark" aria-label="Home">
          <span className="brand-badge">GS</span>
          <span className="brand-name">{profile.name}</span>
        </a>
        <div className="nav-actions">
          <SoundToggle />
          <ThemeToggle />
        </div>
      </header>

      <main className="site-main">
        <section className="page-hero not-found">
          <div className="halftone" aria-hidden="true" />
          <p className="not-found-code" aria-hidden="true">404</p>
          <h1 className="page-title">
            This page is <span className="pow">missing</span>.
          </h1>
          <p className="page-lead">The address may be mistyped, or the page may have moved.</p>
          <div className="hero-cta">
            <a href="/" className="button">
              Back to the start <ArrowIcon />
            </a>
          </div>
          <nav className="not-found-links" aria-label="Other places to go">
            {links.map((link) => (
              <a key={link.href} href={link.href} className="chip">{link.label}</a>
            ))}
          </nav>
        </section>
      </main>

      <SiteFooter tagline={`${profile.role} · ${profile.location}`} copy={`© ${profile.name}`} />
    </div>
  );
}
