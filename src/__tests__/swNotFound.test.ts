/** public/sw-not-found.js: a file of the app that is "not found" is asked for once more, past the browser's cache; nothing else is touched. */
import { describe, expect, it } from 'vitest';
import source from '../../public/sw-not-found.js?raw';

const HOME = 'https://app.test';
function worker(answers: Record<string, number[]>) {
  const asked: { url: string; cache?: string }[] = [];
  const self = {
    location: { origin: HOME, href: `${HOME}/sw.js` },
    fetch: async (input: Request | string, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.url;
      asked.push({ url, cache: init?.cache });
      return new Response('', { status: answers[url]?.shift() ?? 200 });
    },
  };
  new Function('self', source)(self);
  return { fetch: (url: string) => self.fetch(new Request(url)).then((r) => r.status), asked };
}

describe('the worker asks again for a file that is "not found"', () => {
  const file = `${HOME}/assets/index-Ab12Cd34.js`;
  it("once more, past the browser's cache", async () => {
    const w = worker({ [file]: [404, 200] });
    expect(await w.fetch(file)).toBe(200);
    expect(w.asked).toEqual([
      { url: file, cache: undefined },
      { url: file, cache: 'reload' },
    ]);
  });
  it('only once: a file that is really gone stays "not found"', async () => {
    const w = worker({ [file]: [404, 404, 200] });
    expect(await w.fetch(file)).toBe(404);
    expect(w.asked).toHaveLength(2);
  });
  it('not for a file that came, another failure, an address outside /assets/ or another site', async () => {
    const other = ['https://other.test/assets/a.js', `${HOME}/samples/piano2/A0.mp3`];
    const w = worker({ [file]: [200], [other[0]]: [404], [other[1]]: [404], [`${HOME}/assets/b.js`]: [500] });
    for (const url of [file, ...other, `${HOME}/assets/b.js`]) await w.fetch(url);
    expect(w.asked).toHaveLength(4);
  });
});
