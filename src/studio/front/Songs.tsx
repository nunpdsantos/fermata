import { useRef, useState } from 'react';
import { band, MARCH, moved } from '../lesson/chords';
import { useFresh } from '../lesson/fresh';
import { Voice, type StepProps } from '../lesson/parts';
import { useLesson } from '../lesson/place';
import { GAP } from '../lesson/pulse';
import { InTime, ReadLine } from '../lesson/reading';
import { beside } from '../lesson/sounds';
import { PACES } from '../lesson/staff';
import { useChords } from '../lesson/useChords';
import { usePhrases } from '../lesson/usePhrases';
import { usePlayer } from '../lesson/usePlayer';
import { useNewcomerSolfege } from '../newcomer';
import type { Grade } from '../practice/skills';
import { useWords } from '../words';
import { COURSE, EARNED, gradeOf } from './course';
import { showShelf, showSong, songPlayed, useCourse, useFront } from './front';
import { GradeRow } from './Grades';
import { SONGS, whole, type Song } from './tunes';
import './front.css';

const lessonOf = ({ id }: Song) => COURSE.find((l) => l.open === EARNED[id])!;
/** The lesson that teaches the last of what it needs has been done. */
const useEarned = () => {
  const places = useLesson((s) => s.at);
  return ({ id }: Song) => !!places[EARNED[id]].done;
};
const useTitle = () => {
  const { w } = useWords();
  return ({ name }: Song) => (typeof name === 'string' ? name : w(...name));
};

/**
 * The songs of the course, a grade at a time and all of them open: one whose
 * lesson is still to come says which it is, and is played by the green key, as
 * the first tune.
 */
function List() {
  const { w } = useWords();
  const title = useTitle();
  const frame = useFresh<HTMLDivElement>('songs');
  const earned = useEarned();
  const known = useFront((s) => s.known);
  const { grade } = useCourse();
  const shelf = useFront((s) => s.shelf) ?? grade;
  const inGrade = (g: Grade) => SONGS.filter(({ id }) => gradeOf(id) === g);
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="songs">
      <div className="ft-scroll">
        <div className="ft-page">
          <section className="ft-controls">
            <div className="ft-context">
              <p className="ft-overline">{w('Songs', 'Canções', 'Canciones')}</p>
              <span className="ft-tally">{`${known.length} / ${SONGS.length}`}</span>
            </div>
            <h1 className="ft-question" tabIndex={-1}>
              {w('Pick a song', 'Escolhe uma canção', 'Elige una canción')}
            </h1>
            <GradeRow
              now={shelf}
              count={(g) => {
                const all = inGrade(g);
                return [all.filter(({ id }) => known.includes(id)).length, all.length];
              }}
              pick={showShelf}
            />
          </section>
          <ul className="ft-levels">
            {inGrade(shelf).map((song) => (
              <li key={song.id}>
                <button className="ft-level" onClick={() => showSong(song.id)}>
                  <b aria-hidden="true">♪</b>
                  <span>
                    <cite>{title(song)}</cite>
                    {known.includes(song.id) && (
                      <i aria-label={w(', played whole', ', tocada inteira', ', tocada entera')}> ✓</i>
                    )}
                    {!earned(song) && (
                      <small>
                        {w('Lesson: ', 'Aula: ', 'Lección: ')}
                        {w(...lessonOf(song).name)}
                      </small>
                    )}
                  </span>
                  <span aria-hidden="true">›</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={() => showSong(null)}>
          <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
        </button>
      </nav>
    </div>
  );
}

const toList = () => showSong('list');
/** One song, at the learner's own pace and then with the beat. */
function Whole({ song }: { song: Song }) {
  const { w } = useWords();
  const say = usePhrases();
  const player = usePlayer();
  const { home, signature, octave } = useChords(player);
  const [timed, setTimed] = useState(false);
  const [done, setDone] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const frame = useFresh<HTMLDivElement>(String(timed));
  const name = <cite>{useTitle()(song)}</cite>;
  /** Not read yet: the green key shows the way, and playing it to its end is the whole of it. */
  const guided = !useEarned()(song);
  useNewcomerSolfege();
  const plain = whole(song);
  const tune = song.band ? { ...moved(plain, home), signature } : plain;
  const { beats, ...written } = tune;
  const { slow = 1 } = song;
  const props: StepProps = {
    player,
    done: () => {
      setDone(true);
      songPlayed(song.id);
    },
  };
  const both = { meter: true, end: true } as const;
  const won = w('You played it!', 'Tocaste-a!', '¡La has tocado!');
  const turn = () => {
    player.stop();
    setDone(false);
    setTimed(!timed);
    page.current?.scrollTo?.(0, 0);
  };
  return (
    <div className="ft-frame ft-lesson" ref={frame} data-lesson="songs" data-step={timed ? 'time' : 'pace'}>
      <div className="ft-scroll" ref={page} key={String(timed)}>
        {timed ? (
          <InTime
            {...props}
            {...both}
            label={say.time.label}
            tunes={[tune]}
            paces={PACES.map((p) => p * slow)}
            band={
              song.band
                ? (gap, lead) => band(MARCH, home, gap, lead)
                : song.bass && ((gap, lead) => beside(song.bass!.line, song.bass!.low(octave.low), gap, lead))
            }
            won={won}
            wonCopy={name}
          />
        ) : (
          <ReadLine
            {...props}
            {...(song.loose ? { ...both, meter: false, ...written, timing: beats } : { ...both, ...tune })}
            label={w('At your pace', 'Ao teu ritmo', 'A tu ritmo')}
            ask={
              !guided
                ? say.read
                : player.piano
                  ? w('Tap the green key', 'Carrega na tecla verde', 'Pulsa la tecla verde')
                  : w('Tap the green dot', 'Carrega no ponto verde', 'Pulsa el punto verde')
            }
            guided={guided}
            gap={GAP * 0.8 * slow}
            copy={name}
            lines={song.lines.map((l) => l.notes.length)}
            won={won}
            wonCopy={name}
            known
          />
        )}
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={toList}>
          <span aria-hidden="true">‹</span> {w('Songs', 'Canções', 'Canciones')}
        </button>
        {!song.loose && (
          <button data-ready={(done && !timed && !guided) || undefined} onClick={turn}>
            {timed ? w('At your pace', 'Ao teu ritmo', 'A tu ritmo') : say.time.label}{' '}
            <span aria-hidden="true">›</span>
          </button>
        )}
      </nav>
      <Voice player={player} />
    </div>
  );
}

/** The songs of the course, to be played again for the pleasure of it. */
export default function Songs() {
  const id = useFront((s) => s.song);
  const song = SONGS.find((s) => s.id === id);
  return song ? <Whole key={song.id} song={song} /> : <List />;
}
