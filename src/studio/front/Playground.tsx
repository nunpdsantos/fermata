import { fretsFor, lowestC, placed } from '../lesson/highLow';
import { COUNT, HAND } from '../lesson/harmony';
import { Actions, Instrument, Page, Voice } from '../lesson/parts';
import { usePlayer, type Player } from '../lesson/usePlayer';
import { getPitchClass } from '../../core/constants/notes';
import { chordSymbol, fromSymbol, midi, tone } from '../music';
import { Explain } from '../Explain';
import { explainedPlay } from '../explained';
import { openExplore, setStudio, useStudio } from '../session';
import { leaveTool } from '../ways';
import { useAppStore } from '../../state/store';
import { useWords } from '../words';
import { qualityName } from '../../utils/qualityName';
import { BAND, BAND_BPM, FIVE, OWN, SONG_LENGTH } from './band';
import { useFront } from './front';
import './front.css';

const written = (symbol: string) => chordSymbol(fromSymbol(symbol).actual);

function Why() {
  const { w } = useWords();
  return (
    <button className="ft-link" onClick={() => setStudio({ panel: 'explain' })}>
      {w('Explain this', 'Explicar', 'Explícame')} <span aria-hidden="true">→</span>
    </button>
  );
}
/** A band going round four chords, and the five notes to make something up with over it. */
function Along({ player }: { player: Player }) {
  const { w, noteName } = useWords();
  const capo = useAppStore((s) => s.capoFret);
  const { piano, opens, now } = player;
  const playing = now.id === 'band';
  const counting = playing && now.at !== null && now.at < 0;
  const at = playing && now.at !== null && now.at >= 0 ? Math.floor(now.at / 2) % BAND.length : null;
  const frets = fretsFor(lowestC(piano, opens, capo), opens, capo);
  const low = piano ? 60 : opens[0];
  const five = Array.from({ length: 37 }, (_, i) => low + i).filter((n) => FIVE.includes(n % 12));
  const inChord = at === null ? [] : fromSymbol(BAND[at]).actual.notes.map((n) => getPitchClass(n) as number);
  const rests = five.filter((n) => inChord.includes(n % 12));
  return (
    <Page
      back={leaveTool}
      corner={<Why />}
      title={
        counting
          ? w('Ready…', 'Prepara-te…', 'Prepárate…')
          : playing
            ? w('Tap any marked note', 'Carrega nas marcadas', 'Pulsa las marcadas')
            : w('Start the band', 'Chama a banda', 'Llama a la banda')
      }
      copy={
        counting ? (
          <span className="ft-count">
            <b>{now.at! + COUNT + 1}</b>
          </span>
        ) : (
          playing &&
          w(
            'Make something up. The light ones rest.',
            'Inventa. As claras descansam.',
            'Inventa. Las claras descansan.',
          )
        )
      }
      call={playing && !counting}
      stage={
        <Instrument
          player={player}
          hold={piano ? [67, 79] : frets}
          grip={placed(five, piano ? null : opens, frets)}
          // Those of the five that are in the chord now: good to stay on.
          lit={rests}
        />
      }
    >
      <p className="sr-only">
        {w('The marked notes: ', 'As notas marcadas: ', 'Las notas marcadas: ') +
          FIVE.map((n) => noteName(tone(n))).join(', ')}
      </p>
      <div className="ft-song" role="list" aria-label={w('Chords', 'Acordes', 'Acordes')}>
        {BAND.map((s, i) => (
          <span key={i} role="listitem" aria-current={at === i || undefined} data-on={at === i || undefined}>
            {written(s)}
          </span>
        ))}
      </div>
      <Actions
        player={player}
        call={!playing}
        items={[
          {
            id: 'band',
            label: w('Start', 'Começar', 'Empezar'),
            run: () =>
              player.loop(
                'band',
                BAND.flatMap((c) => [c, c]),
                BAND_BPM,
              ),
          },
        ]}
      />
    </Page>
  );
}

/** Five chords that go together. The last four tapped are a song, ready to play. */
function Chords({ player }: { player: Player }) {
  const { w, lang, noteLabel, noteName } = useWords();
  const song = useFront((s) => s.mine);
  const shown = useFront((s) => s.shown);
  const capo = useAppStore((s) => s.capoFret);
  const { piano, now } = player;
  const playing = now.id === 'mine';
  const at = playing && now.at !== null && now.at >= 0 ? Math.floor(now.at / 2) % song.length : null;
  const symbol = at === null ? shown : song[at];
  const grip = player.shape(symbol ?? 'G');
  const chord = symbol ? fromSymbol(symbol).actual : null;
  const full = song.length === SONG_LENGTH;
  function hear(s: string) {
    useFront.setState({ shown: s, mine: [...song, s].slice(-SONG_LENGTH) });
    player.chord('chord', s);
  }
  return (
    <Page
      back={leaveTool}
      corner={<Why />}
      title={
        chord
          ? noteLabel(chord.root) + ' ' + qualityName(chord.quality, lang).toLocaleLowerCase()
          : w('Tap a chord', 'Carrega num acorde', 'Pulsa un acorde')
      }
      copy={
        chord
          ? chord.notes.map(noteName).join(' · ')
          : w(
              'Any order. They go together.',
              'Por qualquer ordem. Combinam.',
              'En cualquier orden. Combinan.',
            )
      }
      stage={
        <Instrument
          player={player}
          // An empty neck has no shape to centre on: the open strings and three frets.
          hold={piano ? HAND : symbol ? undefined : [capo, capo + 3]}
          grip={symbol ? grip : { notes: [], stops: [] }}
          lit={now.id === 'chord' || at !== null ? grip.notes.map(midi) : []}
        />
      }
    >
      <div className="ft-song" role="group" aria-label={w('Chords', 'Acordes', 'Acordes')}>
        {OWN.map((s) => (
          <button key={s} aria-pressed={symbol === s} data-call={!shown || undefined} onClick={() => hear(s)}>
            {written(s)}
          </button>
        ))}
      </div>
      <div className="ft-mine">
        <ol aria-label={w('Your song', 'A tua canção', 'Tu canción')}>
          {Array.from({ length: SONG_LENGTH }, (_, i) => (
            <li key={i} data-on={at === i || undefined}>
              {song[i] ? written(song[i]) : ''}
            </li>
          ))}
        </ol>
        <Actions
          player={player}
          call={full}
          items={[
            {
              id: 'mine',
              label: w('Play your song', 'Tocar a tua canção', 'Tocar tu canción'),
              off: song.length < 2,
              run: () =>
                player.loop(
                  'mine',
                  song.flatMap((c) => [c, c]),
                  BAND_BPM,
                ),
            },
          ]}
        />
      </div>
    </Page>
  );
}

/** Explore, to play: two things to do and no words to know. */
export default function Playground() {
  const words = useWords();
  const { w } = words;
  const player = usePlayer();
  const free = useStudio((s) => s.free) ?? 'along';
  const explain = useStudio((s) => s.panel === 'explain');
  const chords = free === 'chords';
  const band = w('Band', 'Banda', 'Banda');
  const song = w('Your song', 'A tua canção', 'Tu canción');
  const go = (to: typeof free) => {
    player.stop();
    openExplore(to);
  };
  return (
    <div className="ft-frame ft-lesson ft-front" data-step={chords ? 'chords' : 'along'}>
      <div className="ft-scroll">{chords ? <Chords player={player} /> : <Along player={player} />}</div>
      <nav className="ft-topics" aria-label={w('Explore', 'Explorar', 'Explorar')}>
        <button aria-pressed={!chords} onClick={() => go('along')}>
          {band}
        </button>
        <button aria-pressed={chords} onClick={() => go('chords')}>
          {song}
        </button>
      </nav>
      {explain && <Explain name={chords ? song : band} text={explainedPlay(words, free)} />}
      <Voice player={player} />
    </div>
  );
}
