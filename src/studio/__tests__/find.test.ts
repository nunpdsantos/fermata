import { describe, expect, it } from 'vitest';
import { withCourse, type SearchResult } from '../../components/navigation/quickSearchResults';
import { COURSE } from '../front/course';
import { findInCourse, nearestTo, type Found } from '../front/find';
import { PRACTICES } from '../practice/skills';
import { DUETS } from '../front/duets';
import { SONGS } from '../front/tunes';

const ids = (query: string, most?: number, way?: 'piano' | 'guitar') =>
  findInCourse(query, most, way).map((f: Found) =>
    f.kind === 'lesson' ? 'lesson.' + f.lesson.id : f.kind === 'practice' ? f.id : f.kind + '.' + f.id,
  );

describe('what the search finds of the course', () => {
  it('finds every lesson, exercise and song by its own name, in each language, first or among its namesakes', () => {
    const all: [string, readonly string[]][] = [
      ...COURSE.map((l) => ['lesson.' + l.id, l.name] as [string, readonly string[]]),
      ...PRACTICES.map((s) => [s.id, s.name] as [string, readonly string[]]),
      ...SONGS.map(
        (s) =>
          ['song.' + s.id, typeof s.name === 'string' ? [s.name] : s.name] as [string, readonly string[]],
      ),
    ];
    const lost = all.flatMap(([id, names]) =>
      names
        .filter((name) => !name.includes('{') && !ids(name, 9).includes(id))
        .map((name) => `${id}: ${name}`),
    );
    expect(lost).toEqual([]);
  });

  it('has the pieces for two hands of the instrument in hand, and not those of the other', () => {
    for (const { id, name, for: way } of DUETS)
      for (const said of typeof name === 'string' ? [name] : name) {
        expect(ids(said, 9, way), said).toContain('song.' + id);
        expect(ids(said, 9, way === 'piano' ? 'guitar' : 'piano'), said).not.toContain('song.' + id);
      }
    // The name in the corner of the six lessons leads to them, in the three languages.
    for (const heading of ['melody and bass', 'melodia e baixo', 'melodia y bajo'])
      expect(ids(heading, 9), heading).toEqual(
        expect.arrayContaining(
          ['bass', 'turns', 'both', 'walk', 'waltz', 'piece'].map((id) => `lesson.${id}`),
        ),
      );
    expect(ids('duas maos', 9).filter((id) => id.startsWith('song.hands-')).length).toBeGreaterThan(2);
    expect(ids('carulli', 9, 'guitar')).toContain('song.thumb-waltz');
  });

  it.each([
    ['notas no piano', 'lesson.names'],
    ['dó', 'lesson.names'],
    ['parabens', 'song.birthday'],
    ['cumpleaños', 'song.birthday'],
    ['canções', 'room.songs'],
    ['menor', 'lesson.minor'],
    ['cadencia', 'lesson.close'],
    ['clave de fa', 'read.bass'],
    ['tercina', 'rhythm.triplets'],
    ['quavers', 'rhythm.eighths'],
    ['ditado', 'ear.write'],
    ['dorico', 'lesson.modes'],
    ['circle of fifths', 'lesson.circle'],
    ['solfejo', 'skill.sing'],
    ['ritmo', 'skill.rhythm'],
    ['teste', 'room.quiz'],
    ['exercícios', 'room.drills'],
    ['o meu nível', 'room.level'],
    ['how to read music', 'skill.read'],
    // No name has every word: what has most of them.
    ['ler notas no piano', 'skill.read'],
    ['ler notas no piano', 'lesson.names'],
    ['aprender a tocar piano', 'lesson.tune'],
  ])('"%s" finds %s', (query, id) => {
    expect(ids(query)).toContain(id);
  });

  it('finds the theory lessons by the name they have in the menu', () => {
    for (const name of ['Theory lessons', 'Aulas de teoria', 'Lecciones de teoría'])
      expect(ids(name), name).toContain('room.theory');
  });
  it.each([
    ['home', 'room.home'],
    ['início', 'room.home'],
    ['plan de hoy', 'room.home'],
    ['grau 3', 'level.3'],
    ['teste de nível', 'room.level'],
    ['I already play', 'room.level'],
    ['lista de canciones', 'room.songs'],
    ['explorar', 'room.explore'],
    ['legato', 'hand.quiet'],
    ['o meu piano', 'hand.own'],
    ['practice plan', 'hand.plan'],
    ['mi piano', 'hand.own'],
    ['plano de treino', 'hand.plan'],
    ['plan de práctica', 'hand.plan'],
    ['improvisação', 'ear.answer'],
    ['call and response', 'ear.answer'],
  ])('knows what people call it: %s', (typed, first) => {
    expect(ids(typed)[0]).toBe(first);
  });

  it('offers what only the other instrument has, and nothing of it where this one has its own', () => {
    expect(findInCourse('pedal', 6, 'guitar')).toEqual([
      expect.objectContaining({ id: 'hand.pedal', on: 'piano' }),
    ]);
    expect(findInCourse('hammer on', 6, 'guitar')).toEqual([expect.not.objectContaining({ on: 'guitar' })]);
    expect(findInCourse('ligados', 6, 'guitar')[0]).toMatchObject({ id: 'hand.alberti' });
  });

  it('gives an exercise the name it has on the instrument in hand, and only that', () => {
    for (const word of ['barre', 'pestana', 'cejilla']) {
      // The piano has no barre: what is found is the guitar's, and says so.
      expect(findInCourse(word, 9, 'piano'), word).toEqual([
        expect.objectContaining({ id: 'hand.pedal', on: 'guitar' }),
      ]);
      expect(ids(word, 9, 'guitar'), word).toContain('hand.pedal');
    }
    expect(ids('piano', 9, 'guitar')).not.toContain('hand.own');
    expect(ids('guitar', 9, 'piano')).not.toContain('hand.own');
    expect(ids('finger numbers')).toContain('skill.hand');
  });
  it('knows what was meant by a word with a letter wrong, and leaves alone what is right or too short', () => {
    expect(
      ['chrods', 'rythm', 'ritimo', 'Betoven', 'metronmo'].map((q) => nearestTo(q, ['metronomo'])),
    ).toEqual(['chords', 'rhythm', 'ritmo', 'beethoven', 'metronomo']);
    for (const query of ['', 'xyz', 'chords', 'zzzzzzzz', 'Am7']) expect(nearestTo(query), query).toBeNull();
  });
  it('has the concert at home, where it is once a grade is done', () => {
    for (const word of ['concert', 'concerto', 'concierto', 'recital'])
      expect(ids(word)[0], word).toBe('room.concert');
  });
  it('finds nothing for what the course does not have', () => {
    for (const query of ['', '  ', 'lydian', 'xyz', 'Cmaj7#11']) expect(findInCourse(query)).toEqual([]);
  });

  it('comes before Explore, but after what is written as a chord, a scale or a key', () => {
    const row = (
      type: SearchResult['type'],
      source: SearchResult['source'],
      label: string,
    ): SearchResult => ({
      type,
      source,
      label,
      action: () => {},
    });
    const course = [row('Course', 'course', 'Major and minor')];
    const theory = row('Lesson', 'lesson', 'Natural Minor');
    const labels = (query: string, rest: SearchResult[]) =>
      withCourse(query, course, rest, 'Theory').map((r) => r.label);
    expect(labels('menor', [row('Scale', 'fuzzy-scale', 'C minor'), theory])[0]).toBe('Major and minor');
    expect(labels('Am', [row('Chord', 'chord', 'A minor')])[0]).toBe('A minor');
    expect(labels('C major scale', [row('Scale', 'reading-scale', 'C major')])[0]).toBe('C major');
    expect(withCourse('menor', course, [theory], 'Theory').map((r) => r.badge)).toEqual([
      undefined,
      'Theory',
    ]);
  });
});
