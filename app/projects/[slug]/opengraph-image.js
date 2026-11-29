import { ImageResponse } from 'next/og';
import { comic, halftone, halftoneSize } from '@/data/theme';
import { featuredProjects, getProject, profile, siteUrl } from '@/data/profile';

export const alt = `A project write-up by ${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Prerendered like the page beside it, and for the same reason as the travel city cards: the slug
// list is known at build time, and dynamicParams = false 404s an unknown one before Satori runs.
//
// The file has to exist at all because the page sets its own `openGraph` — a child's object replaces
// the layout's whole, so the root share card stops being inherited and the link unfurls bare.
export const dynamicParams = false;

export function generateStaticParams() {
  return featuredProjects.map((project) => ({ slug: project.slug }));
}

// The palette lives in one place now; see the warning in data/theme.js.
const { paper, ink, inkSoft, pop } = comic;

export default async function Image({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return new Response('Not found', { status: 404 });

  const host = siteUrl.replace(/^https?:\/\//, '');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: paper,
          backgroundImage: halftone,
          backgroundSize: halftoneSize,
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* top row: badge */}
        <div style={{ display: 'flex' }}>
          <div
            style={{
              display: 'flex',
              background: pop,
              color: ink,
              fontSize: 30,
              fontWeight: 800,
              padding: '12px 26px',
              border: `4px solid ${ink}`,
              borderRadius: 14,
              boxShadow: `7px 7px 0 ${ink}`,
              letterSpacing: 1,
            }}
          >
            ANDROID PROJECT
          </div>
        </div>

        {/* title + stack */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              display: 'flex',
              color: ink,
              fontSize: 92,
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: -2,
            }}
          >
            {project.title}
          </div>
          <div style={{ display: 'flex', color: inkSoft, fontSize: 36, fontWeight: 500 }}>
            {project.stack.join(' · ')}
          </div>
        </div>

        {/* bottom row: author + url */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', color: ink, fontSize: 32, fontWeight: 700 }}>
            {profile.name} · {profile.role}
          </div>
          <div style={{ display: 'flex', color: ink, fontSize: 32, fontWeight: 800 }}>{host}</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
