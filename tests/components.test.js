// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import JsonLd from '@/components/json-ld';
import ProjectCard from '@/components/project-card';
import TypewriterText from '@/components/typewriter-text';
import PortfolioShell from '@/components/portfolio-shell';
import SpotCard from '@/components/travel/spot-card';
import SpotFilter from '@/components/travel/spot-filter';
import { ThemeToggle } from '@/components/comic-chrome';
import { featuredProjects, projects, typewriterPhrases } from '@/data/profile';

vi.mock('next/navigation', () => ({ usePathname: () => '/projects' }));

const reduceMotion = () => window.matchMedia.mockReturnValue({ matches: true });

describe('JsonLd', () => {
  it('cannot be closed early by its data, and still parses to the same value', () => {
    const data = { note: '</script><script>alert(1)</script>' };
    const { container } = render(<JsonLd data={data} />);
    const script = container.querySelector('script');
    expect(script.innerHTML).not.toContain('<');
    expect(JSON.parse(script.innerHTML)).toEqual(data);
  });
});

describe('ProjectCard', () => {
  it('sends a featured project to its write-up', () => {
    render(<ProjectCard project={featuredProjects[0]} />);
    expect(screen.getByRole('link').getAttribute('href')).toBe(`/projects/${featuredProjects[0].slug}`);
  });

  it('sends any other project to GitHub in a new tab', () => {
    const project = projects.find((entry) => !entry.featured);
    render(<ProjectCard project={project} />);
    const link = screen.getByRole('link');
    expect([link.getAttribute('href'), link.target, link.rel]).toEqual([project.href, '_blank', 'noreferrer']);
  });
});

describe('SpotCard', () => {
  it('shows the rating and tags', () => {
    render(<SpotCard spot={{ name: 'Toit', rating: 4, tags: ['rooftop'], mapHref: 'https://example.com' }} />);
    expect(screen.getByRole('img', { name: 'Rated 4 out of 5' }).querySelectorAll('.is-on')).toHaveLength(4);
    expect(screen.getByText('rooftop')).toBeTruthy();
  });

  it('leaves out whatever a spot does not have', () => {
    const { container } = render(<SpotCard spot={{ name: 'Toit', area: null, note: null, rating: null, tags: null, mapHref: '#' }} />);
    expect(container.querySelector('.spot-area, .spot-note, .spot-rating, .chip-row')).toBeNull();
  });
});

describe('SpotFilter', () => {
  const groups = [
    { id: 'breweries', label: 'Breweries', spots: [{ name: 'Toit', mapHref: '#' }] },
    { id: 'lakes', label: 'Lakes', spots: [{ name: 'Ulsoor', mapHref: '#' }, { name: 'Sankey', mapHref: '#' }] },
  ];
  const spots = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

  beforeEach(() => window.history.replaceState(null, '', '/bengaluru'));

  it('shows everything, then narrows to a category and back, keeping the URL in step', () => {
    render(<SpotFilter groups={groups} />);
    expect(spots()).toEqual(['Toit', 'Ulsoor', 'Sankey']);

    fireEvent.click(screen.getByRole('button', { name: /Lakes/ }));
    expect(spots()).toEqual(['Ulsoor', 'Sankey']);
    expect(window.location.search).toBe('?c=lakes');
    expect(screen.getByRole('button', { name: /Lakes/ }).getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: /All/ }));
    expect(spots()).toHaveLength(3);
    expect(window.location.search).toBe('');
  });

  it('opens a shared ?c= link already filtered', () => {
    window.history.replaceState(null, '', '/bengaluru?c=lakes');
    render(<SpotFilter groups={groups} />);
    expect(spots()).toEqual(['Ulsoor', 'Sankey']);
  });

  it('ignores an unknown ?c=', () => {
    window.history.replaceState(null, '', '/bengaluru?c=nope');
    render(<SpotFilter groups={groups} />);
    expect(spots()).toHaveLength(3);
  });

  it('hides the chips when there is only one category', () => {
    render(<SpotFilter groups={groups.slice(0, 1)} />);
    expect(screen.queryByRole('toolbar')).toBeNull();
  });
});

describe('ThemeToggle', () => {
  it('flips the theme and remembers it', () => {
    document.body.classList.add('dark-theme');
    render(<ThemeToggle />);
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(document.body.classList.contains('dark-theme')).toBe(false);
    expect(window.localStorage.getItem('theme')).toBe('light');
    fireEvent.click(button);
    expect(document.body.classList.contains('dark-theme')).toBe(true);
    expect(window.localStorage.getItem('theme')).toBe('dark');
  });
});

describe('SoundToggle', () => {
  // the preference lives in module scope, so each test needs a fresh copy of the module
  const mount = async () => {
    vi.resetModules();
    const { SoundToggle } = await import('@/components/comic-chrome');
    render(<SoundToggle />);
    return screen.getByRole('button');
  };

  it('starts on, and remembers being switched off', async () => {
    const button = await mount();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(window.localStorage.getItem('sound')).toBe('off');
  });

  it('starts off for visitors who prefer reduced motion', async () => {
    reduceMotion();
    expect((await mount()).getAttribute('aria-pressed')).toBe('false');
  });

  it('puts a saved choice ahead of the reduced-motion default', async () => {
    reduceMotion();
    window.localStorage.setItem('sound', 'on');
    expect((await mount()).getAttribute('aria-pressed')).toBe('true');
  });
});

describe('TypewriterText', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const step = (ms) => act(() => vi.advanceTimersByTime(ms));

  it('starts on the first phrase, then deletes it and types the next', () => {
    const { container } = render(<TypewriterText />);
    const text = () => container.querySelector('.typewriter-text').textContent;
    const seen = new Set([text()]);
    expect(text()).toBe(typewriterPhrases[0]);
    for (let i = 0; i < 400 && text() !== typewriterPhrases[1]; i += 1) {
      step(50);
      seen.add(text());
    }
    expect(seen).toContain('');
    expect(text()).toBe(typewriterPhrases[1]);
  });

  it('stays still for visitors who prefer reduced motion', () => {
    reduceMotion();
    const { container } = render(<TypewriterText />);
    // small steps: React only schedules the next keystroke once each one has rendered
    for (let i = 0; i < 60; i += 1) {
      step(50);
      expect(container.querySelector('.typewriter-text').textContent).toBe(typewriterPhrases[0]);
    }
  });
});

describe('PortfolioShell', () => {
  it('marks the current page in the nav', () => {
    render(<PortfolioShell>page</PortfolioShell>);
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect([...nav.querySelectorAll('.active')].map((link) => link.textContent)).toEqual(['Projects']);
  });

  it('locks scrolling while the menu is open and releases it on close', () => {
    render(<PortfolioShell>page</PortfolioShell>);
    const button = screen.getByRole('button', { name: 'Toggle navigation' });
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(document.body.classList.contains('menu-locked')).toBe(true);
    fireEvent.click(document.querySelector('.drawer-scrim'));
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.body.classList.contains('menu-locked')).toBe(false);
  });
});
