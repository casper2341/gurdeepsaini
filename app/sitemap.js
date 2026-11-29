import { featuredProjects, routes, siteUrl } from '@/data/profile';

// The route list and its lastmod dates live in profile.js, so the nav and this file can't disagree.
// Featured projects add one write-up page each, dated by when that write-up last changed.
export default function sitemap() {
  const pages = routes.map((route) => ({
    url: `${siteUrl}${route.href === '/' ? '' : route.href}`,
    lastModified: new Date(route.updated),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const writeups = featuredProjects.map((project) => ({
    url: `${siteUrl}/projects/${project.slug}`,
    lastModified: new Date(project.writeup.updated),
    changeFrequency: 'yearly',
    priority: 0.7,
  }));

  return [...pages, ...writeups];
}
