// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it } from 'vitest';
import { trapTab } from '../focus.ts';

let root: HTMLElement;
beforeEach(() => {
  document.body.innerHTML = `<button id="behind">Behind</button>
    <div id="root" tabindex="-1"><button id="close">Close</button><h2 id="title" tabindex="-1">Title</h2>
    <select id="menu"><option>1</option></select><button id="off" disabled>Off</button><button id="other" tabindex="-1">Another tab</button><a id="link" href="/">Link</a></div>
    <button id="after">After</button>`;
  root = document.getElementById('root')!;
});
afterEach(() => { document.body.innerHTML = ''; });

const at = () => document.activeElement!.id;
function press(shiftKey = false) {
  const e = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true });
  expect(trapTab(e, root)).toBe(true);
  // The browser never makes the step: Safari would pass over the buttons and the links.
  expect(e.defaultPrevented).toBe(true);
  return at();
}

it('stops at every control of the sheet, in order, once for a group with arrows, and goes round', () => {
  document.getElementById('close')!.focus();
  expect([press(), press(), press(), press()]).toEqual(['menu', 'link', 'close', 'menu']);
  expect([press(true), press(true), press(true)]).toEqual(['close', 'link', 'menu']);
});

it('goes on from where the focus is, a title too, and comes in from outside', () => {
  document.getElementById('title')!.focus();
  expect(press()).toBe('menu');
  document.getElementById('title')!.focus();
  expect(press(true)).toBe('close');
  root.focus();
  expect(press()).toBe('close');
  root.focus();
  expect(press(true)).toBe('link');
  document.getElementById('behind')!.focus();
  expect(press()).toBe('close');
  document.getElementById('behind')!.focus();
  expect(press(true)).toBe('link');
});

it('passes over what does not take the focus, and a sheet with nothing to press takes it itself', () => {
  document.getElementById('menu')!.focus = () => {};
  document.getElementById('close')!.focus();
  expect(press()).toBe('link');
  root.innerHTML = '<p>Words only.</p>';
  expect(press()).toBe('root');
});

it('leaves every other key alone', () => {
  const e = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });
  expect(trapTab(e, root)).toBe(false);
  expect(e.defaultPrevented).toBe(false);
});
