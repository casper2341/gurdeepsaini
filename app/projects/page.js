import Link from 'next/link';
import PortfolioShell from '@/components/portfolio-shell';
import Reveal from '@/components/reveal';
import ProjectCard from '@/components/project-card';
import { ArrowIcon } from '@/components/icons';
import { featuredProjects, projects } from '@/data/profile';

const experiments = projects.filter((project) => !project.featured);

export const metadata = {
  title: 'Projects',
  description:
    'A collection of Android and Kotlin projects by Gurdeep Saini — Jetpack Compose, Firebase, Room, WorkManager, GenAI and more.',
  alternates: { canonical: '/projects' },
};

export default function ProjectsPage() {
  return (
    <PortfolioShell>
      <section className="page-hero">
        <div className="halftone" aria-hidden="true" />
        <Reveal as="p" className="eyebrow">Projects</Reveal>
        <Reveal as="h1" className="page-title" delay={60}>
          Things I build for <span className="pow">fun</span> and rigor.
        </Reveal>
        <Reveal as="p" className="page-lead" delay={120}>
          Android apps, AI-enabled experiments and implementation-focused proofs of concept — all on GitHub.
        </Reveal>
      </section>

      <section className="section">
        <Reveal as="p" className="section-kicker">Featured</Reveal>
        <Reveal as="h2" className="section-title" delay={60}>
          The ones I&apos;d walk you through.
        </Reveal>
        <div className="project-grid">
          {featuredProjects.map((project, i) => (
            <ProjectCard key={project.title} project={project} delay={i * 90} />
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal as="p" className="section-kicker">More experiments</Reveal>
        <Reveal as="h2" className="section-title" delay={60}>
          Proofs of concept, small apps and early builds.
        </Reveal>
        <div className="project-grid wide">
          {/* stagger by column, not by position: index × 90ms gave the last card ~2s of delay
              after it had already scrolled into view */}
          {experiments.map((project, i) => (
            <ProjectCard key={project.title} project={project} delay={(i % 3) * 90} />
          ))}
        </div>
      </section>

      <section className="section cta-section">
        <Reveal className="cta-panel">
          <p className="eyebrow">Let&apos;s build</p>
          <h2>Want to collaborate on something?</h2>
          <div className="hero-cta">
            <Link href="/contact" className="button">Get in touch <ArrowIcon /></Link>
          </div>
        </Reveal>
      </section>
    </PortfolioShell>
  );
}
