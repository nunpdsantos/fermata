import { describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n';
import { useAppStore } from '../../state/store';
import { SONGS } from '../front/tunes';
import { splitIn } from '../lesson/chords';
import { everyExercise, everyStep } from './helpers/everyLesson';
import { reset } from './helpers/lessonDriver';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
// Some hundreds of screens in one test: slow where the machine is busy.
vi.setConfig({ testTimeout: 240_000 });

const sources = import.meta.glob<string>(['../{lesson,practice,front}/*.{ts,tsx}', '../*.tsx'], {
  eager: true,
  query: '?raw',
  import: 'default',
});
/** Only a piano has them. */
const KEYS = {
  en: /\b(white|black|green|next|no|same|\d) keys?\b/i,
  pt: /\bteclas?\b|notas (brancas|pretas)/i,
  es: /\bteclas?\b|notas (blancas|negras)/i,
};

describe('What a screen says is so', () => {
  reset();
  it('knows a piano’s words from those that both instruments share', () => {
    expect('Leave out no key.').toMatch(KEYS.en);
    expect('The same tune, in the key of G').not.toMatch(KEYS.en);
    expect('Não saltes nenhuma tecla.').toMatch(KEYS.pt);
    expect('Solo teclas blancas.').toMatch(KEYS.es);
  });
  it.each(['en', 'pt', 'es'] as const)('in %s nobody with a guitar is told of keys', async (lang) => {
    await i18n.changeLanguage(lang);
    useAppStore.setState({ instrument: 'guitar' });
    const said: string[] = [];
    const see = (at: string) => {
      const text = document.querySelector('.ft-lesson')!.textContent!;
      const wrong = text.match(KEYS[lang]);
      if (wrong) said.push(`${at}: ${wrong[0]}`);
    };
    everyStep(see);
    everyExercise(see);
    await i18n.changeLanguage('en');
    expect(said).toEqual([]);
  });
  it('nor by what comes after an answer: whatever speaks of keys asks for the instrument first', () => {
    const said: string[] = [];
    for (const [path, source] of Object.entries(sources)) {
      const lines = source.split('\n');
      lines.forEach((line, i) => {
        if (!/['"`][^'"`]*(\bteclas?\b|notas (brancas|blancas|pretas|negras))/i.test(line)) return;
        // What the hands do is written for each instrument apart, and seen above; a name for the guitar follows its own.
        if (/(find|hands)\.ts$/.test(path) || /^\s*guitar:/.test(lines[i + 1] ?? '')) return;
        const before = lines.slice(Math.max(0, i - 14), i + 1).join('\n');
        if (!/piano/i.test(before)) said.push(`${path}:${i + 1} ${line.trim()}`);
      });
    }
    expect(said).toEqual([]);
  });
  it('a bar that holds two chords says how long each of them lasts', () => {
    const silent: string[] = [];
    let seen = 0;
    everyStep((at) => {
      for (const part of document.querySelectorAll('.ft-chart [data-part]')) {
        seen++;
        if (!/\d/.test(part.querySelector('small')?.textContent ?? '')) silent.push(at);
      }
    });
    expect(seen).toBeGreaterThan(0);
    expect(silent).toEqual([]);
    // Three beats to a bar, and one bar has two and one.
    expect(splitIn([3, 2, 1, 3], 3)).toEqual([1, 2]);
    // Two chords in every bar, or bars alone: nothing stands out.
    expect(splitIn([2, 2, 2, 2])).toEqual([]);
    expect(splitIn([4, 4, 8])).toEqual([]);
  });
  it('a tune has one name in each language, wherever it is played', () => {
    const named = new Map<string, readonly string[]>();
    for (const { name } of SONGS) if (typeof name !== 'string') named.set(name[0], name);
    expect(named.size).toBeGreaterThan(5);
    const apart: string[] = [];
    for (const [path, source] of Object.entries(sources)) {
      const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
      const three = [...code.matchAll(/(?:w\(|\[)\s*'([^'\n]+)',\s*'([^'\n]+)',\s*'([^'\n]+)',?\s*[)\]]/g)];
      for (const [, en, pt, es] of three.filter(([, en]) => named.has(en) || en === 'Ode to Joy')) {
        const known = named.get(en) ?? named.set(en, [en, pt, es]).get(en)!;
        if (known[1] !== pt || known[2] !== es) apart.push(`${path}: ${en}, ${pt}, ${es}`);
      }
      if (/songbook\.ts$|tunes\.ts$/.test(path)) continue;
      // By its English name alone, in every language.
      for (const en of named.keys()) {
        const alone = code.split(en).length - 1 - three.filter((x) => x[1] === en).length;
        const twins = three
          .filter((x) => x[1] === en)
          .reduce((n, x) => n + x.slice(2).filter((t) => t === en).length, 0);
        if (alone > twins) apart.push(`${path}: ${en}`);
      }
    }
    expect(apart).toEqual([]);
  });
});
