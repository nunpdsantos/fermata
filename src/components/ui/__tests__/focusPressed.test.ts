import { afterEach, describe, expect, it } from 'vitest';
import { focusWhatIsPressed } from '../focus';

/** A click as Safari leaves it: `holds` has the focus, `on` is clicked. A test cannot make a trusted click, so the listener is called by hand. */
function click(on: Element, holds: Element | null, isTrusted = true) {
  let listener: (e: MouseEvent) => void = () => {};
  const doc = { activeElement: holds, addEventListener: (_: string, fn: typeof listener) => (listener = fn), removeEventListener: () => {} };
  focusWhatIsPressed(doc as unknown as Document);
  listener({ isTrusted, target: on } as unknown as MouseEvent);
}

describe('what is pressed has the focus, in Safari too', () => {
  afterEach(() => document.body.replaceChildren());
  const page = () => {
    document.body.innerHTML = '<main tabindex="-1"><button id="a"><span>Chords</span></button><input><p>words</p></main>';
    return (query: string) => document.querySelector<HTMLElement>(query)!;
  };

  it('a button, by whatever part of it is touched, when the page around it has the focus', () => {
    const $ = page();
    click($('#a span'), $('main'));
    expect(document.activeElement).toBe($('#a'));
  });
  it('a button when nothing has it', () => {
    const $ = page();
    click($('#a'), document.body);
    expect(document.activeElement).toBe($('#a'));
  });
  it('not when a field holds it on purpose, nor for words, nor for a click that a program makes', () => {
    const $ = page();
    $('input').focus();
    click($('#a'), $('input'));
    click($('p'), $('main'));
    click($('#a'), $('main'), false);
    expect(document.activeElement).toBe($('input'));
  });
});
