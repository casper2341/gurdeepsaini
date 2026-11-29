import Link from 'next/link';
import Reveal from '@/components/reveal';
import { ArrowIcon, ExternalIcon } from '@/components/icons';

// One card for both the home grid and /projects. A featured project links to its write-up on this
// site; the rest go straight to GitHub in a new tab, marked with the external-link badge.
//
// Reveal wraps the link rather than rendering as it. Reveal is a client component, and props into a
// client component have to be serializable — so next/link goes in as a child, not as an `as` prop.
export default function ProjectCard({ project, delay = 0 }) {
  const body = (
    <>
      {!project.featured && (
        <span className="project-external" aria-hidden="true"><ExternalIcon /></span>
      )}
      <h3>{project.title}</h3>
      <p>{project.blurb}</p>
      <div className="chip-row">
        {project.stack.map((tech) => (
          <span key={tech} className="chip">{tech}</span>
        ))}
      </div>
      <span className="project-cta">
        {project.featured ? 'Read the write-up' : 'View on GitHub'} <ArrowIcon />
      </span>
    </>
  );

  return (
    <Reveal className="project-card-slot" delay={delay}>
      {project.featured ? (
        <Link href={`/projects/${project.slug}`} className="project-card">{body}</Link>
      ) : (
        <a href={project.href} target="_blank" rel="noreferrer" className="project-card">{body}</a>
      )}
    </Reveal>
  );
}
