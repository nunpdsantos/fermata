import { useEffect, useLayoutEffect } from 'react';
import { useAppStore } from '../../state/store';
import { band, MARCH, moved } from '../lesson/chords';
import { useFresh } from '../lesson/fresh';
import { Choice } from '../lesson/choice';
import { Voice, type StepProps } from '../lesson/parts';
import { Bookmark, Slips, useLesson, useSlips } from '../lesson/place';
import { GAP } from '../lesson/pulse';
import { InTime, ReadLine } from '../lesson/reading';
import { beside } from '../lesson/sounds';
import { PACES } from '../lesson/staff';
import { useChords } from '../lesson/useChords';
import { usePhrases } from '../lesson/usePhrases';
import { useEight } from '../lesson/useOctave';
import { usePlayer } from '../lesson/usePlayer';
import { useNewcomerSolfege } from '../newcomer';
import type { Grade } from '../practice/skills';
import { useWords } from '../words';
import { COURSE, EARNED, gradeOf, rhythmOf, type SongId } from './course';
import { DUETS } from './duets';
import { inTurn, warningOf } from './hard';
import { lineOf, lineWith } from './excerpt';
import { LinePick } from './LinePick';
import {
  beatIsNext,
  opensInTime,
  concertDue,
  performed,
  showShelf,
  showSong,
  songAt,
  songPlayed,
  useCourse,
  useFront,
} from './front';
import { GradeRow } from './Grades';
import { PART } from './opening';
import { SONGS, whole, type Song } from './tunes';
import { OnPaper } from './OnPaper';
import { PieceForTwo } from './PieceForTwo';
import { useConcert } from './useConcert';
import { useLines } from './useLines';
import { useShown } from './useShown';
import { useSoonOr } from './useSoonOr';
import { useEarned, useNext, useRhythmFirst, useTitleFirst } from './useWay';
import { Way } from './Way';
import './front.css';

const useTitle = () => {
  const { w } = useWords();
  return ({ name }: Pick<Song, 'name'>) => (typeof name === 'string' ? name : w(...name));
};

/** What the learner's own instrument plays: the songs, and the pieces for two hands written for it. */
const useBook = () => {
  const way = useAppStore((s) => s.instrument) === 'piano' ? 'piano' : 'guitar';
  return { songs: SONGS, duets: DUETS.filter((p) => p.for === way), way };
};
/** The same kind of thing in the same grade, in the order of the list. */
const shelfOf = (id: SongId, of: readonly { id: SongId }[]) =>
  of.map((x) => x.id).filter((x) => gradeOf(x) === gradeOf(id));

/**
 * The songs of the course, a grade at a time and all of them open: one whose
 * lesson is still to come says which it is, and is played by the green key, as
 * the first tune. Those for two hands stand first, wherever a grade has any.
 */
function List() {
  const { w } = useWords();
  const title = useTitle();
  const player = usePlayer();
  const frame = useFresh<HTMLDivElement>('songs');
  useLayoutEffect(() => {
    const { from } = useFront.getState();
    if (from) frame.current?.querySelector(`[data-song="${from}"]`)?.scrollIntoView?.({ block: 'center' });
  }, [frame]);
  const earned = useEarned();
  const known = useFront((s) => s.known);
  const timed = useFront((s) => s.timed);
  const lost = useFront((s) => s.lost);
  const { grade } = useCourse();
  const shelf = useFront((s) => s.shelf) ?? grade;
  const { songs, duets, way } = useBook();
  const all = [...duets, ...songs];
  const played = (of: readonly { id: SongId }[]) => of.filter(({ id }) => known.includes(id)).length;
  const inGrade = <T extends { id: SongId }>(of: readonly T[], g: Grade) =>
    of.filter(({ id }) => gradeOf(id) === g);
  /** The piece the grade ends with is being chosen: one whose own rhythm is still to be learnt cannot be it. */
  const due = concertDue(shelf);
  const places = useLesson((s) => s.at);
  const waits = (id: SongId) => {
    const rhythm = due ? rhythmOf(id) : undefined;
    return rhythm && rhythm !== 'tune' && !places[rhythm].done ? rhythm : undefined;
  };
  /** Of those whose lesson has been done, the easiest not played yet. */
  const [first] = inTurn(
    inGrade(all, shelf)
      .map(({ id }) => id)
      .filter((id) => !known.includes(id) && earned(id) && !waits(id)),
    // What was played as the other instrument has it says nothing here.
    known.filter((id) => gradeOf(id) === shelf && all.some((s) => s.id === id)),
  );
  const lessonName = (open: (typeof COURSE)[number]['open']) =>
    w('Lesson: ', 'Aula: ', 'Lección: ') + w(...COURSE.find((l) => l.open === open)!.name);
  /** Under its name: that it is not all of it, what is still to come of it, and what is hard in it. */
  const about = (id: SongId) => {
    const part = PART[id];
    const hard = warningOf(id, way === 'piano');
    return [
      part && w(...part).replace(/^\p{L}/u, (c) => c.toUpperCase()),
      known.includes(id)
        ? !timed.includes(id) &&
          (beatIsNext(id)
            ? w('Now with the beat', 'Agora com o tempo', 'Ahora con el pulso')
            : lessonName(rhythmOf(id)!))
        : waits(id)
          ? lessonName(waits(id)!)
          : earned(id)
            ? id === first && w('Next for you', 'A seguir, para ti', 'La siguiente para ti')
            : lessonName(EARNED[id]),
      !timed.includes(id) && hard && w(...hard),
    ]
      .filter(Boolean)
      .join(' · ');
  };
  const kinds = [
    {
      name:
        way === 'piano'
          ? w('Both hands', 'As duas mãos', 'Las dos manos')
          : w('Melody and bass', 'Melodia e baixo', 'Melodía y bajo'),
      of: inGrade(duets, shelf),
    },
    {
      name: w('Melody alone', 'Só a melodia', 'Solo la melodía'),
      of: inGrade(songs, shelf),
    },
  ].filter(({ of }) => of.length);
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="songs">
      <div className="ft-scroll">
        <div className="ft-page">
          <section className="ft-controls">
            <div className="ft-context">
              <p className="ft-overline">{w('Songs', 'Canções', 'Canciones')}</p>
              <span className="ft-tally">
                {w(
                  `${played(all)} of ${all.length} played`,
                  `${played(all)} de ${all.length} tocadas`,
                  `${played(all)} de ${all.length} tocadas`,
                )}
              </span>
            </div>
            <h1 className="ft-question" tabIndex={-1}>
              {due
                ? w('Choose a concert piece', 'Escolhe a peça do concerto', 'Elige la pieza del concierto')
                : w('Pick a song', 'Escolhe uma canção', 'Elige una canción')}
            </h1>
            {lost && (
              <p className="ft-copy" role="status">
                {w(
                  'The song in that link is not here. These are.',
                  'A canção dessa ligação não está aqui. Estas estão.',
                  'La canción de ese enlace no está aquí. Estas sí.',
                )}
              </p>
            )}
            <GradeRow
              now={shelf}
              count={(g) => [played(inGrade(all, g)), inGrade(all, g).length]}
              pick={showShelf}
            />
          </section>
          <div className="ft-shelf">
            {kinds.map(({ name, of }, i) => (
              <section key={i} aria-labelledby={`ft-kind-${i}`}>
                <h2 id={`ft-kind-${i}`} className="ft-kind" hidden={kinds.length < 2}>
                  {name}
                </h2>
                <ul className="ft-levels">
                  {of.map((song) => (
                    <li key={song.id}>
                      <button className="ft-level" data-song={song.id} onClick={() => showSong(song.id)}>
                        <b aria-hidden="true">{'for' in song ? '♫' : '♪'}</b>
                        <span>
                          <cite>{title(song)}</cite>
                          {known.includes(song.id) && (
                            <i aria-label={w(', played whole', ', tocada inteira', ', tocada entera')}> ✓</i>
                          )}
                          {about(song.id) && <small>{about(song.id)}</small>}
                        </span>
                        <span aria-hidden="true">›</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={() => showSong(null)}>
          <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
        </button>
      </nav>
      <Voice player={player} />
    </div>
  );
}

/**
 * One song: at the learner's own pace, then with the beat, then the next one.
 * What goes wrong with the beat is played by itself, the line it is in, the
 * same two ways, and then the song again.
 */
function Whole({ song }: { song: Song }) {
  const { w } = useWords();
  const say = usePhrases();
  const player = usePlayer();
  const { home, signature, octave } = useChords(player);
  const eight = useEight(player);
  const rhythm = useRhythmFirst(song.id);
  // A rhythm of notes shorter than the learner has met is written once the lesson on them has been done.
  const loose = !!song.loose && !!rhythm;
  /** Left half-way, it goes on from there: at one's own pace, or with the beat. */
  const { step, part, done, setDone, to, back, mark } = useLines(song.id, player, (left) =>
    Number(!loose && (left === undefined ? opensInTime(song.id) : !!left)),
  );
  const timed = !!step;
  /** For now there is nothing after one's own pace: its rhythm has a lesson still to come. */
  const waits = !!rhythm && !timed;
  const screen = `${part}/${timed}`;
  const page = useTitleFirst(screen);
  const frame = useFresh<HTMLDivElement>(screen);
  const only = PART[song.id];
  const name = (
    <>
      <cite>{useTitle()(song)}</cite>
      {only && ', ' + w(...only)}
    </>
  );
  const { guided, show } = useShown(song.id);
  const { count, slip } = useSlips();
  const soonOr = useSoonOr();
  const concert = useConcert(song.id);
  const onwards = useNext(song.id, shelfOf(song.id, SONGS));
  const next = concert?.next ?? onwards;
  useNewcomerSolfege();
  const played = part === null ? song : lineOf(song, part);
  /** In the instrument's own key, where a band plays along. */
  const inKey = (plain: ReturnType<typeof whole>) =>
    song.band ? { ...moved(plain, home), signature } : plain;
  const tune = inKey(whole(played));
  const { beats, ...written } = tune;
  const { slow = 1 } = song;
  const props: StepProps = {
    player,
    done: () => {
      setDone(true);
      if (part !== null) return;
      // Its notes at any pace are one thing, with the beat another: the list says which.
      songPlayed(song.id, timed, count.of);
      // Both ways of playing it are done: the next time it begins anew.
      if (!timed && !waits) return;
      songAt(song.id);
      // Without its own rhythm it is not yet the song it can be at a concert.
      if (timed) performed(song.id);
    },
  };
  const both = { meter: true, end: part === null } as const;
  const won =
    part === null
      ? (timed && concert?.won) || w('You played it!', 'Tocaste-a!', '¡La has tocado!')
      : w('That line is yours', 'Essa linha já é tua', 'Esa línea ya es tuya');
  const wonCopy =
    part === null || !timed
      ? waits && (part === null || loose)
        ? loose
          ? rhythm
          : soonOr(rhythm, () => to(1))
        : (part === null && (timed ? concert?.counts : concert?.soon)) || name
      : w('Now the whole song again.', 'Agora a canção inteira.', 'Ahora la canción entera.');
  const tap = player.piano
    ? w('Tap the green key', 'Carrega na tecla verde', 'Pulsa la tecla verde')
    : w('Tap the green dot', 'Carrega no ponto verde', 'Pulsa el punto verde');
  const choice = song.lines.length > 1 && (
    <LinePick lines={song.lines.length} part={part} pick={(line) => to(step, line)} />
  );
  return (
    <div className="ft-frame ft-lesson" ref={frame} data-lesson="songs" data-step={timed ? 'time' : 'pace'}>
      <div className="ft-scroll" ref={page} key={screen}>
        <Slips.Provider value={slip}>
          <Choice.Provider value={choice}>
            {timed ? (
              <InTime
                {...props}
                {...both}
                label={say.time.label}
                copy={name}
                tunes={[tune]}
                paces={PACES.map((p) => p * slow)}
                band={
                  song.band
                    ? part === null
                      ? (gap, lead) => band(MARCH, home, gap, lead)
                      : undefined
                    : played.bass &&
                      ((gap, lead) => beside(played.bass!.line, played.bass!.low(octave.low), gap, lead))
                }
                guided={guided}
                missed={
                  part === null && song.lines.length > 1
                    ? (i) => ({
                        id: 'part',
                        label: w('Just this line', 'Só esta linha', 'Solo esta línea'),
                        run: () => to(0, lineWith(song, i)),
                      })
                    : undefined
                }
                won={won}
                wonCopy={wonCopy}
              />
            ) : (
              <Bookmark.Provider value={mark}>
                <ReadLine
                  {...props}
                  {...(loose ? { ...both, meter: false, ...written, timing: beats } : { ...both, ...tune })}
                  label={w('At your pace', 'Ao teu ritmo', 'A tu ritmo')}
                  ask={guided ? tap : say.read}
                  guided={guided}
                  show={show}
                  gap={GAP * 0.8 * slow}
                  copy={name}
                  lines={played.lines.map((l) => l.notes.length)}
                  won={won}
                  wonCopy={wonCopy}
                  known
                />
              </Bookmark.Provider>
            )}
          </Choice.Provider>
        </Slips.Provider>
      </div>
      <Way
        steps={waits ? 1 : 2}
        step={step}
        back={back}
        next={
          timed && part !== null
            ? {
                label: w('Whole song', 'Canção inteira', 'Canción entera'),
                go: () => to(1),
              }
            : timed
              ? next
              : waits
                ? part === null || loose
                  ? onwards
                  : { label: w('Whole song', 'Canção inteira', 'Canción entera'), go: () => to(0) }
                : { label: say.time.label, go: () => to(1, part) }
        }
        ready={done}
      />
      <Voice player={player} />
      <OnPaper title={name} tunes={song.lines.map((_, i) => inKey(whole(lineOf(song, i))))} eight={eight} />
    </div>
  );
}

/** The songs of the course, to be played again for the pleasure of it. */
export default function Songs() {
  const id = useFront((s) => s.song);
  const { songs, duets } = useBook();
  // Another instrument: the same music as it is written for that one, or the tune alone.
  const was = DUETS.find((s) => s.id === id);
  const same = <T extends Pick<Song, 'id' | 'name'>>(all: readonly T[]) =>
    all.find((s) => s.id === id) ?? all.find((s) => was && String(s.name) === String(was.name));
  const duet = same(duets);
  const song = duet ? undefined : same(songs);
  const shown = (duet ?? song)?.id;
  useEffect(() => {
    // One written for the other instrument alone: the list is on screen, and it is what is open.
    if (id && id !== 'list' && id !== shown) showSong(shown ?? 'list');
  }, [shown, id]);
  if (song) return <Whole key={song.id} song={song} />;
  if (duet) return <PieceForTwo key={duet.id} piece={duet} shelf={shelfOf(duet.id, duets)} />;
  return <List />;
}
