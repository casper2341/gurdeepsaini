// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MapViewport from '@/components/travel/map-viewport';

const WIDTH = 1000;
const HEIGHT = 500;
let onPinClick;

// jsdom does no layout: give the map a size where one viewBox unit is one px, and stub what it lacks.
beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, WIDTH, HEIGHT));
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.hasPointerCapture = () => true;
  onPinClick = vi.fn((event) => event.preventDefault());
  render(
    <MapViewport width={WIDTH} height={HEIGHT} label="Map" maxZoom={4}>
      <a href="/bengaluru" data-title="Bengaluru" data-meta="1 spot" data-testid="pin" onClick={onPinClick}>pin</a>
    </MapViewport>,
  );
});

const button = (name) => screen.getByRole('button', { name });
const pin = () => screen.getByTestId('pin');
function view() {
  const { transform } = document.querySelector('.map-layer').style;
  const [x, y = 0] = transform.match(/translate\(([^)]*)\)/)[1].split(',').map(parseFloat);
  return { x, y, k: parseFloat(transform.match(/scale\((.*)\)/)[1]) };
}
const pointer = (type, id, x, y) =>
  fireEvent(pin(), new PointerEvent(type, { bubbles: true, pointerId: id, pointerType: 'touch', clientX: x, clientY: y }));

describe('zoom buttons', () => {
  it('zoom about the centre, stop at the limit and reset', () => {
    expect(button('Zoom out').disabled).toBe(true);
    fireEvent.click(button('Zoom in'));
    expect(view()).toEqual({ x: -400, y: -200, k: 1.8 });
    for (let i = 0; i < 5; i += 1) fireEvent.click(button('Zoom in'));
    expect(view().k).toBe(4);
    expect(button('Zoom in').disabled).toBe(true);
    fireEvent.click(button('Reset map'));
    expect(view()).toEqual({ x: 0, y: 0, k: 1 });
    expect(button('Reset map').disabled).toBe(true);
  });
});

describe('wheel', () => {
  it('zooms with Ctrl held but leaves plain scrolling to the page', () => {
    expect(fireEvent.wheel(pin(), { deltaY: -50 })).toBe(true); // not prevented
    expect(button('Reset map').disabled).toBe(true);
    // The event init for ctrlKey is honoured on a real WheelEvent
    const event = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: -50, ctrlKey: true, clientX: 0, clientY: 0 });
    expect(fireEvent(pin(), event)).toBe(false);
    expect(view().k).toBeCloseTo(Math.exp(0.5));
    expect(view()).toMatchObject({ x: 0, y: 0 }); // anchored on the pointer
  });
});

describe('dragging', () => {
  it('pans, but never past the edge of the map', () => {
    fireEvent.click(button('Zoom in'));
    pointer('pointerdown', 1, 500, 250);
    pointer('pointermove', 1, 550, 270);
    expect(view()).toMatchObject({ x: -350, y: -180 });
    pointer('pointermove', 1, 5000, 5000);
    expect(view()).toMatchObject({ x: 0, y: 0 });
  });

  it('does not open the pin it ends on, but the next real click does', () => {
    pointer('pointerdown', 1, 500, 250);
    pointer('pointermove', 1, 520, 250);
    pointer('pointerup', 1, 520, 250);
    fireEvent.click(pin());
    expect(onPinClick).not.toHaveBeenCalled();
    fireEvent.click(pin());
    expect(onPinClick).toHaveBeenCalledTimes(1);
  });

  it('still counts a slightly shaky press as a click', () => {
    pointer('pointerdown', 1, 500, 250);
    pointer('pointermove', 1, 502, 251);
    pointer('pointerup', 1, 502, 251);
    fireEvent.click(pin());
    expect(onPinClick).toHaveBeenCalledTimes(1);
  });

  it('pinching doubles the zoom when the fingers move twice as far apart', () => {
    pointer('pointerdown', 1, 400, 250);
    pointer('pointerdown', 2, 500, 250);
    pointer('pointermove', 2, 600, 250);
    expect(view().k).toBeCloseTo(2);
  });
});

describe('balloon', () => {
  it('appears on keyboard focus and goes away on blur', () => {
    fireEvent.focusIn(pin());
    expect(document.querySelector('.map-balloon').textContent).toBe('Bengaluru1 spot');
    fireEvent.focusOut(pin());
    expect(document.querySelector('.map-balloon')).toBeNull();
  });
});
