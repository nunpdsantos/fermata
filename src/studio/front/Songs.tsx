import { useRef, useState } from 'react';
import { band, MARCH, moved } from '../lesson/chords';
import { useFresh } from '../lesson/fresh';
import { Voice, type StepProps } from '../lesson/parts';
import { useLesson } from '../lesson/place';
import { InTime, ReadLine } from '../lesson/reading';
import { countedIn } from '../lesson/pulse';
import { leadIn } from '../lesson/staff';
import { beside } from '../lesson/sounds';
import { useChords } from '../lesson/useChords';
import { usePhrases } from '../lesson/usePhrases';
import { usePlayer } from '../lesson/usePlayer';
import { useNewcomerSolfege } from '../newcomer';
import { useWords } from '../words';
import { EARNED, LEVELS } from './course';
import { showSong, songPlayed, useFront } from './front';
import { SONGS, whole, type Song } from './tunes';
import './front.css';

const levelOf = ({ id }: Song) => LEVELS.find((l) => l.lessons.some((x) => x.open === EARNED[id]))!;
const useTitle = () => {
  const { w } = useWords();
  return ({ name }: Song) => (typeof name === 'string' ? name : w(...name));
};

/** Every song of the course: those earned open, the others say in which grade and level they come. */
function List() {
  const { w } = useWords();
  const title = useTitle();
  const frame = useFresh<HTMLDivElement>('songs');
  const places = useLesson((s) => s.at);
  const known = useFront((s) => s.known);
  const earned = SONGS.filter(({ id }) => places[EARNED[id]].done);
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="songs">
      <div className="ft-scroll">
        <div className="ft-page">
          <section className="ft-controls">
            <div className="ft-context">
              <p className="ft-overline">
                {earned.length
                  ? w('Play again', 'Tocar outra vez', 'Tocar otra vez')
                  : w('Songs', 'Canções', 'Canciones')}
              </p>
              <span className="ft-tally">{`${earned.length} / ${SONGS.length}`}</span>
            </div>
            <h1 className="ft-question" tabIndex={-1}>
              {earned.length
                ? w('Songs you can play', 'O que já sabes tocar', 'Lo que ya sabes tocar')
                : w('Songs you will play', 'O que vais tocar', 'Lo que vas a tocar')}
            </h1>
          </section>
          <ul className="ft-levels">
            {SONGS.map((song) => (
              <li key={song.id}>
                {earned.includes(song) ? (
                  <button className="ft-level" onClick={() => showSong(song.id)}>
                    <b aria-hidden="true">♪</b>
                    <span>
                      <cite>{title(song)}</cite>
                      {known.includes(song.id) && (
                        <i aria-label={w(', played whole', ', tocada inteira', ', tocada entera')}> ✓</i>
                      )}
                    </span>
                    <span aria-hidden="true">›</span>
                  </button>
                ) : (
                  <p className="ft-level">
                    <b aria-hidden="true">♪</b>
                    <span>
                      <cite>{title(song)}</cite>
                      <small>
                        {w('Grade ', 'Grau ', 'Grado ')}
                        {levelOf(song).grade} · {w(...levelOf(song).name)}
                      </small>
                    </span>
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={() => showSong(null)}>
          <span aria-hidden="true">‹</span> {w('Home', 'Início', 'Inicio')}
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
  useNewcomerSolfege();
  const plain = whole(song);
  const tune = song.band ? { ...moved(plain, home), signature } : plain;
  const { beats, ...written } = tune;
  const props: StepProps = {
    player,
    done: () => {
      setDone(true);
      if (timed || song.loose) songPlayed(song.id);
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
            ask={say.time.ask}
            copy={say.lead(leadIn(tune) / countedIn(tune.unit))}
            tunes={[tune]}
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
            ask={say.read}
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
          <button data-ready={(done && !timed) || undefined} onClick={turn}>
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
