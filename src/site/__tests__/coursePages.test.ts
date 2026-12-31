import { describe, it, expect } from 'vitest';
import { SONGS } from '../../studio/front/tunes';
import { DUETS } from '../../studio/front/duets';
import { EARNED, LEVELS } from '../../studio/front/course';
import { SKILLS } from '../../studio/practice/skills';
import { trialIn, tuneIn } from '../../state/bootView';
import { inked } from '../notation';
import { appLessonUrl, ORIGIN } from '../addresses';
import { SITE_LANGS, type SiteLang } from '../content';
import { countsOf, exercisesOf, GRADES, partsOf, songsOf } from '../courseData';
import { DRAWN, gradeMain, landingMain, songsMain } from '../coursePages';
import { LESSON_LINES, SKILL_LINES } from '../courseWords';
import { COMPOSERS, FREE_AFTER, ORIGINS, TYPESET } from '../origins';
import { PICTURES, pictureSrc, type PictureId } from '../pictures';
import { PUBLIC_WORDS } from '../publicWords';
import { servedFiles } from './served';

const ids = [...SONGS, ...DUETS].map(({ id }) => id);
const lessons = LEVELS.flatMap((part) => part.lessons);

describe('the music and why it may be used', () => {
  it('every song and piece has its origin, and nothing else does', () => {
    expect(Object.keys(ORIGINS).sort()).toEqual([...ids].sort());
    expect(new Set(ids)).toEqual(new Set(Object.keys(EARNED)));
  });

  it(`every composer has been dead for more than ${FREE_AFTER} years, as the page says`, () => {
    const year = new Date().getFullYear();
    for (const { name, born, died } of Object.values(COMPOSERS)) {
      expect(died - born, name[0]).toBeGreaterThan(20);
      expect(year - died, name[0]).toBeGreaterThan(FREE_AFTER);
    }
  });

  it('whoever typeset a piece is named on the songs page, with the licence and the piece', () => {
    for (const lang of SITE_LANGS) {
      const { main } = songsMain(lang);
      const names = new Map(songsOf(lang).map((song) => [song.id, song.name]));
      for (const { by, licence, of } of TYPESET) {
        const line = main.split('\n').find((l) => l.includes(by))!;
        expect(line).toContain(licence);
        for (const id of of) expect(line).toContain(names.get(id));
      }
    }
  });
});

describe('what the pages say of the course is the course\'s', () => {
  it('a sentence for every lesson and every skill, in three different languages', () => {
    expect(Object.keys(LESSON_LINES).sort()).toEqual(lessons.map(({ open }) => open as string).sort());
    for (const { id } of SKILLS) expect(SKILL_LINES[id], id).toBeDefined();
    for (const [id, line] of [...Object.entries(LESSON_LINES), ...Object.entries(SKILL_LINES)]) {
      expect(new Set(line).size, id).toBe(3);
      for (const said of line!) expect(said, id).toMatch(/^[\p{Lu}¿«“].{10,110}[.?]$/u);
    }
  });

  it('every lesson\'s address is one the app opens; the first tune too, also for whoever has played it', () => {
    for (const { open } of lessons) {
      const url = new URL(appLessonUrl('en', open));
      if (open === 'tune') expect([url.href, tuneIn(url.search)]).toEqual([`${ORIGIN}/?try=tune&lang=en`, true]);
      else expect(trialIn(url.search), open).toBe(open);
    }
  });

  it('the counts are what the pages list', () => {
    const all = countsOf();
    expect(all).toEqual({ lessons: lessons.length, exercises: SKILLS.reduce((n, skill) => n + skill.steps.length, 0), pieces: new Set(songsOf('en').map(({ name }) => name)).size });
    for (const grade of GRADES) {
      const main = gradeMain('pt', grade).main;
      const counts = countsOf(grade);
      expect(main.match(/<ol class="lessons">[\s\S]*?<\/ol>/g)!.join('').match(/<li>/g)).toHaveLength(counts.lessons);
      expect(main.match(/\?song=/g)).toHaveLength(songsOf('pt').filter((s) => s.grade === grade).length);
      expect(partsOf(grade).length).toBeGreaterThan(0);
    }
  });

  it('the notes in the names of exercises are Dó Ré Mi in Portuguese and in Spanish, as a newcomer has them', () => {
    const of = (lang: SiteLang) => exercisesOf(1, lang).find(({ id }) => id === 'sing')!.steps;
    expect(of('en')).toContain('C D E');
    expect(of('pt')).toContain('Dó Ré Mi');
    expect(of('es')).toContain('Do Re Mi');
  });

  it('"the first six lessons have no staff" (a question on the landing page): reading starts with the second part', () => {
    expect(LEVELS[0].lessons).toHaveLength(6);
    expect(LEVELS[1].lessons[0].open).toBe('staff');
  });

  it('no page of the course says a word without its place filled in', () => {
    for (const lang of SITE_LANGS) {
      for (const page of [landingMain(lang, { lessons: 136, words: 108 }), songsMain(lang), ...GRADES.map((grade) => gradeMain(lang, grade))]) {
        expect(`${page.main}${page.title}${page.description}`).not.toMatch(/\{\{|undefined|\[object/);
      }
      expect(PUBLIC_WORDS[lang].faq).toHaveLength(PUBLIC_WORDS.en.faq.length);
      expect(PUBLIC_WORDS[lang].limitLines).toHaveLength(PUBLIC_WORDS.en.limitLines.length);
    }
  });
});

describe('the drawings and the pictures', () => {
  it('the first bars of every song: whole, not too wide, in the page\'s ink by day and by night', () => {
    expect([...DRAWN.keys()].sort()).toEqual([...ids].sort());
    for (const [id, { svg, width, height, bars }] of DRAWN) {
      expect(bars, id).toBeGreaterThan(0);
      expect(bars, id).toBeLessThanOrEqual(4);
      expect(width, id).toBeGreaterThanOrEqual(400);
      expect(height, id).toBeGreaterThan(40);
      const file = inked(svg, { day: '#010203', night: '#fdfeff' });
      expect(file, id).toMatch(/^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
      expect(file, id).toContain('#010203');
      expect(file, id).toMatch(/prefers-color-scheme: ?dark[\s\S]*#fdfeff/);
      expect(file, id).not.toMatch(/<script|<foreignObject|href=/);
    }
  });

  it('every picture is there, in each language, by day and by night (npm run pages:pictures)', () => {
    const files = new Set(servedFiles());
    for (const id of Object.keys(PICTURES) as PictureId[]) {
      for (const lang of SITE_LANGS) for (const scheme of ['day', 'night'] as const) expect(files.has(pictureSrc(id, lang, scheme)), pictureSrc(id, lang, scheme)).toBe(true);
    }
  });
});
