import { JSDOM } from 'jsdom';
import { renderToReadableStream } from 'react-dom/server.edge';

// Renders the way the server does, so async pages and components work, and returns the resulting
// document. Effects don't run: this is the HTML a crawler or a visitor without JavaScript gets.
export async function renderHtml(element) {
  const stream = await renderToReadableStream(element, {
    onError(error) {
      throw error;
    },
  });
  await stream.allReady;
  return new JSDOM(await new Response(stream).text()).window.document;
}

export const jsonLdIn = (document) =>
  [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((script) => JSON.parse(script.textContent));

export const params = (values) => ({ params: Promise.resolve(values) });
