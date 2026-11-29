import './globals.css';
import JsonLd from '@/components/json-ld';
import { comic, comicDark } from '@/data/theme';
import { education, profile, siteUrl, yearsOfExperience } from '@/data/profile';

const city = profile.location.split(',')[0];

const description = `${profile.name} — ${profile.role}, ${profile.title} at ${profile.company} in ${city}. ${yearsOfExperience}+ years building fintech apps for 10M+ users with Kotlin, Jetpack Compose and Kotlin Multiplatform.`;

// Search Console's HTML-tag verification. The token isn't secret — it's printed in every page's
// <head> — but it's per-property, so it's read from the environment rather than committed. Unset,
// no tag renders. (A Domain property verified by DNS TXT record needs none of this.)
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    // The home page's <title> is the line Google shows for a name search, and the one most likely to
    // match a recruiter's query — so it carries the role, the city and the stack. ~60 characters
    // before Google truncates. Other pages use the short template.
    default: `${profile.name} — ${profile.role}, ${city} · Kotlin & Compose`,
    template: `%s — ${profile.name}`,
  },
  ...(googleVerification && { verification: { google: googleVerification } }),
  description,
  keywords: [
    'Gurdeep Saini',
    'Android Developer',
    'Kotlin',
    'Jetpack Compose',
    'Kotlin Multiplatform',
    'Android Engineer',
    'Fintech',
    'MoneyView',
    'Bengaluru',
    'Mobile Developer',
  ],
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  publisher: profile.name,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: profile.name,
    title: `${profile.name} — ${profile.role}`,
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${profile.name} — ${profile.role}`,
    description,
    creator: profile.twitter,
  },
  icons: {
    icon: '/icon.svg',
  },
  category: 'technology',
};

export const viewport = {
  // --paper in each theme. The old fixed '#0a0a0a' matched neither palette.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: comic.paper },
    { media: '(prefers-color-scheme: dark)', color: comicDark.paper },
  ],
  width: 'device-width',
  initialScale: 1,
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.title,
  url: siteUrl,
  email: `mailto:${profile.email}`,
  image: `${siteUrl}/icon.svg`,
  worksFor: {
    '@type': 'Organization',
    name: profile.company,
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: city,
    addressCountry: 'IN',
  },
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: education.school,
  },
  hasOccupation: {
    '@type': 'Occupation',
    name: profile.role,
    occupationLocation: { '@type': 'City', name: city },
    skills: 'Kotlin, Jetpack Compose, Kotlin Multiplatform, Server-Driven UI, Coroutines, Flow, Hilt, Koin, Ktor, Room, WorkManager, MVVM, MVI, Clean Architecture',
  },
  sameAs: [profile.github, profile.linkedin],
  knowsAbout: [
    'Android Development',
    'Kotlin',
    'Jetpack Compose',
    'Kotlin Multiplatform',
    'Kotlin Coroutines',
    'Hilt',
    'Room',
    'Firebase',
    'Clean Architecture',
    'Server-Driven UI',
    'iOS Development',
    'Fintech',
  ],
};

// Applies the theme before first paint. Without it, pages paint light and flip to dark once React
// hydrates. ThemeToggle reads the class this sets.
//
// Order of precedence: an explicit choice the visitor made here, then the OS setting, then dark.
// A visitor on a light-mode device used to get dark anyway, because a missing localStorage entry
// read the same as "not light".
const themeScript = `try{var s=localStorage.getItem('theme');document.body.classList.toggle('dark-theme',s?s==='dark':!matchMedia('(prefers-color-scheme: light)').matches)}catch(e){document.body.classList.add('dark-theme')}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      {/* the theme script changes body's class before React hydrates */}
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
        <JsonLd data={jsonLd} />
      </body>
    </html>
  );
}
