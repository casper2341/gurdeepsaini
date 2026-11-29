import Link from 'next/link';
import { notFound } from 'next/navigation';
import PortfolioShell from '@/components/portfolio-shell';
import Reveal from '@/components/reveal';
import JsonLd from '@/components/json-ld';
import { ArrowIcon, GithubIcon } from '@/components/icons';
import { featuredProjects, getProject, profile, siteUrl } from '@/data/profile';

// One write-up page per featured project. The content is all in profile.js; this file is layout.
export const dynamicParams = false;

export function generateStaticParams() {
  return featuredProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  const path = `/projects/${project.slug}`;
  const title = `${project.title} — ${profile.name}`;
  // openGraph and twitter are set whole here because a child's object replaces the layout's rather
  // than merging into it — leaving them out would share this page with the home page's title.
  return {
    title: project.title,
    description: project.blurb,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: path,
      siteName: profile.name,
      title,
      description: project.blurb,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: project.blurb,
      creator: profile.twitter,
    },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { writeup } = project;
  const url = `${siteUrl}/projects/${project.slug}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Projects', item: `${siteUrl}/projects` },
        { '@type': 'ListItem', position: 3, name: project.title, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      name: project.title,
      description: project.blurb,
      url,
      codeRepository: project.href,
      // every featured project is a Kotlin Android app; give projects their own fields if that changes
      programmingLanguage: 'Kotlin',
      runtimePlatform: 'Android',
      keywords: project.stack.join(', '),
      dateModified: writeup.updated,
      author: { '@type': 'Person', name: profile.name, url: siteUrl },
    },
  ];

  return (
    <PortfolioShell>
      <section className="page-hero">
        <div className="halftone" aria-hidden="true" />
        <Reveal as="p" className="eyebrow">Project write-up</Reveal>
        <Reveal as="h1" className="page-title" delay={60}>{project.title}</Reveal>
        <Reveal as="p" className="page-lead" delay={120}>{project.blurb}</Reveal>
        <Reveal className="chip-row" delay={160}>
          {project.stack.map((tech) => (
            <span key={tech} className="chip">{tech}</span>
          ))}
        </Reveal>
        <Reveal className="hero-cta writeup-cta" delay={200}>
          <a href={project.href} target="_blank" rel="noreferrer" className="button">
            <GithubIcon /> Code on GitHub
          </a>
          <Link href="/projects" className="button ghost-button">All projects</Link>
        </Reveal>
      </section>

      <section className="section">
        <div className="writeup">
          <Reveal className="comic-panel">
            <h2>The problem</h2>
            <p>{writeup.problem}</p>
          </Reveal>
          <Reveal className="comic-panel">
            <h2>What I built</h2>
            <ul className="bullet-list">
              {writeup.built.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="comic-panel">
            <h2>How it&apos;s built</h2>
            <p>{writeup.architecture}</p>
          </Reveal>
          {writeup.status && (
            <Reveal className="comic-panel">
              <h2>Status</h2>
              <p>{writeup.status}</p>
            </Reveal>
          )}
        </div>
      </section>

      <section className="section cta-section">
        <Reveal className="cta-panel">
          <p className="eyebrow">Hiring for Android?</p>
          <h2>I do this at work, too.</h2>
          <p className="cta-body">
            {profile.title} at {profile.company} — Kotlin, Compose and KMP for a fintech app with 10M+ users.
          </p>
          <div className="hero-cta">
            <Link href="/experience" className="button">See my experience <ArrowIcon /></Link>
            <Link href="/contact" className="button ghost-button">Get in touch</Link>
          </div>
        </Reveal>
      </section>

      <JsonLd data={jsonLd} />
    </PortfolioShell>
  );
}
