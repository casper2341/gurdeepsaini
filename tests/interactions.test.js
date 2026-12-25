// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// comic-chrome.js and reveal.js keep shared state at module level, so each test loads them fresh.
beforeEach(() => vi.resetModules());

describe('click sound', () => {
  let contexts;
  let played;

  beforeEach(() => {
    contexts = [];
    played = 0;
    const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
    const node = () => ({ connect() {}, stop() {}, start() {}, frequency: param(), Q: param(), gain: param() });
    vi.stubGlobal('AudioContext', class {
      state = 'running';
      currentTime = 0;
      sampleRate = 44100;
      destination = {};
      resume = vi.fn(() => Promise.resolve());
      constructor() { contexts.push(this); }
      createBuffer(_, frames) { return { getChannelData: () => new Float32Array(frames) }; }
      createBufferSource() { return node(); }
      createBiquadFilter() { return node(); }
      createGain() { return node(); }
      createOscillator() { played += 1; return node(); }
    });
  });

  const mount = async () => {
    const { ClickSound, SoundToggle } = await import('@/components/comic-chrome');
    const ui = (
      <>
        <ClickSound />
        <SoundToggle />
        <a className="nav-link" href="#x">link</a>
        <button type="button"><svg data-testid="icon"><path /></svg></button>
        <p>text</p>
      </>
    );
    return { ui, ...render(ui) };
  };

  it('plays for links and buttons, including a click on the icon inside one', async () => {
    await mount();
    fireEvent.click(screen.getByText('link'));
    fireEvent.click(screen.getByTestId('icon').firstChild);
    expect(played).toBe(2);
  });

  it('stays quiet for anything else', async () => {
    await mount();
    fireEvent.click(screen.getByText('text'));
    expect(played).toBe(0);
  });

  it('goes quiet as soon as it is switched off', async () => {
    await mount();
    fireEvent.click(screen.getByRole('button', { name: 'Turn click sound off' }));
    const before = played;
    fireEvent.click(screen.getByText('link'));
    expect(played).toBe(before);
  });

  it('keeps one audio context across page changes', async () => {
    const { ui, unmount } = await mount();
    fireEvent.click(screen.getByText('link'));
    unmount();
    render(ui);
    fireEvent.click(screen.getByText('link'));
    expect([contexts.length, played]).toEqual([1, 2]);
  });

  it('wakes a context iOS has interrupted', async () => {
    await mount();
    fireEvent.click(screen.getByText('link'));
    contexts[0].state = 'interrupted';
    fireEvent.click(screen.getByText('link'));
    expect(contexts[0].resume).toHaveBeenCalledTimes(1);
  });

  it('does nothing in a browser without Web Audio', async () => {
    vi.stubGlobal('AudioContext', undefined);
    await mount();
    expect(() => fireEvent.click(screen.getByText('link'))).not.toThrow();
    expect(played).toBe(0);
  });
});

it('the theme and sound still switch when storage is blocked', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  const { SoundToggle, ThemeToggle } = await import('@/components/comic-chrome');
  render(<><ThemeToggle /><SoundToggle /></>);
  fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
  expect(document.body.classList.contains('dark-theme')).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Turn click sound off' }));
  expect(screen.getByRole('button', { name: 'Turn click sound on' })).toBeTruthy();
});

describe('Reveal', () => {
  let observers;
  beforeEach(() => {
    observers = [];
    vi.stubGlobal('IntersectionObserver', class {
      watching = new Set();
      constructor(callback) { this.callback = callback; observers.push(this); }
      observe(node) { this.watching.add(node); }
      unobserve(node) { this.watching.delete(node); }
    });
  });

  const mount = async () => {
    const { default: Reveal } = await import('@/components/reveal');
    return render(<><Reveal delay={90}>one</Reveal><Reveal as="h2">two</Reveal></>);
  };
  const scrollTo = (node, isIntersecting) => act(() => observers[0].callback([{ target: node, isIntersecting }]));

  it('shows an element once it scrolls into view, then stops watching it', async () => {
    await mount();
    const one = screen.getByText('one');
    scrollTo(one, false);
    expect(one.classList.contains('is-visible')).toBe(false);
    scrollTo(one, true);
    expect(one.classList.contains('is-visible')).toBe(true);
    expect(observers[0].watching.has(one)).toBe(false);
    expect(screen.getByText('two').classList.contains('is-visible')).toBe(false);
  });

  it('shares one observer, and lets go of everything on unmount', async () => {
    const { unmount } = await mount();
    expect(observers).toHaveLength(1);
    expect(observers[0].watching.size).toBe(2);
    unmount();
    expect(observers[0].watching.size).toBe(0);
  });

  it('shows content straight away where the browser cannot observe', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    await mount();
    expect(screen.getByText('one').classList.contains('is-visible')).toBe(true);
  });
});
