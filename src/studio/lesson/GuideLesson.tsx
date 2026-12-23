import { useState } from 'react';
import { atMidi, tone } from '../music';
import { useWords } from '../words';
import { Actions, Instrument, LessonFrame, Page, type StepProps } from './parts';
import { usePlace } from './place';
import { deal } from './cards';
import { Quiz, ReadLine } from './reading';
import { Score } from './Score';
import { C, FIVE, G, GUIDED, GUIDES, NEAR_BY, WHICH } from './staff';
import { useEight, useOctave } from './useOctave';
import { usePlayer } from './usePlayer';

function Meet({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const octave = useOctave(player);
  const eight = useEight(player);
  const [found, setFound] = useState(0);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean } | null>(null);
  const finished = found === GUIDES.length;
  const want = finished ? undefined : octave.at(GUIDES[found]);
  const shown = misses > 2;
  const name = (n: number) => noteName(atMidi(n));
  const { now } = player;
  const at = now.id === 'both' ? now.at : null;
  function tap(n: number) {
    player.stop();
    if (want === undefined) return;
    const ok = n === want;
    setLast({ n, ok });
    setMisses(ok ? 0 : misses + 1);
    if (!ok) return;
    setFound(found + 1);
    if (found + 1 === GUIDES.length) done();
  }
  const slip = last && !last.ok;
  return (
    <Page
      label={`${w('Meet them', 'Conhece-as', 'Conócelas')} · ${found} / ${GUIDES.length}`}
      verdict={finished ? 'right' : slip ? 'wrong' : undefined}
      title={
        finished
          ? w('Your two guides', 'As tuas duas guias', 'Tus dos guías')
          : w('This is ', 'Este é o ', 'Este es ') +
            name(GUIDES[found]) +
            w('. Play it', '. Toca-o', '. Tócalo')
      }
      copy={
        finished
          ? w(
              'From these two you can find the rest.',
              'A partir destas duas encontras as outras.',
              'A partir de estas dos encuentras las demás.',
            )
          : slip
            ? w('That was ', 'Esse foi o ', 'Ese era ') + name(last.n) + '.'
            : found
              ? w(
                  'The clef curls round its line.',
                  'A clave enrola-se na linha dele.',
                  'La clave se enrosca en su línea.',
                )
              : w(
                  'It has a short line of its own.',
                  'Tem uma linha curta só para ele.',
                  'Tiene una línea corta para él.',
                )
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show([
            ...GUIDES.slice(0, found).map(octave.at),
            ...(shown && want !== undefined ? [want] : []),
          ])}
          target={shown ? want : undefined}
          lit={at !== null ? [octave.at(GUIDES[at])] : []}
          mark={last && !finished ? { n: last.n, sign: name(last.n), wrong: !last.ok } : undefined}
          onTap={tap}
        />
      }
    >
      <Score
        notes={GUIDES.map((n, i) => (i <= found ? { n, name: name(n) } : { n, hidden: true }))}
        look={(i) => (i === at ? 'on' : i < found ? 'have' : i === found ? 'next' : undefined)}
        eight={eight}
        named
      />
      <Actions
        player={player}
        items={[
          {
            id: 'both',
            label: w('Hear both', 'Ouvir as duas', 'Oír las dos'),
            off: !finished,
            run: () =>
              player.line(
                'both',
                GUIDES.map((n) => tone(octave.at(n))),
                { gap: 0.8, ring: 0.9 },
              ),
          },
        ]}
      />
    </Page>
  );
}

/** The three between them, each from the note beside it. */
function Beside({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const octave = useOctave(player);
  const eight = useEight(player);
  const [found, setFound] = useState(0);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean } | null>(null);
  const finished = found === NEAR_BY.length;
  const ask = finished ? undefined : NEAR_BY[found];
  const known = [...GUIDES, ...NEAR_BY.slice(0, found).map(({ to }) => to)];
  const shown = misses > 2;
  const name = (n: number) => noteName(atMidi(n));
  const { now } = player;
  const at = now.id === 'five' ? now.at : null;
  function tap(n: number) {
    player.stop();
    if (!ask) return;
    const ok = n === octave.at(ask.to);
    setLast({ n, ok });
    setMisses(ok ? 0 : misses + 1);
    if (!ok) return;
    setFound(found + 1);
    if (found + 1 === NEAR_BY.length) done();
  }
  const slip = last && !last.ok;
  return (
    <Page
      label={`${w('Side by side', 'Ao lado', 'Al lado')} · ${found} / ${NEAR_BY.length}`}
      verdict={finished ? 'right' : slip ? 'wrong' : undefined}
      title={
        ask
          ? (ask.to > ask.from
              ? w('One step above ', 'Um passo acima do ', 'Un paso sobre ')
              : w('One step below ', 'Um passo abaixo do ', 'Un paso bajo ')) + name(ask.from)
          : w('Now you have five notes', 'Já tens cinco notas', 'Ya tienes cinco notas')
      }
      copy={slip && ask ? w('That was ', 'Esse foi o ', 'Ese era ') + name(last.n) + '.' : null}
      call={!finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show([...known, ...(shown && ask ? [ask.to] : [])].map(octave.at))}
          target={shown && ask ? octave.at(ask.to) : undefined}
          lit={at !== null ? [octave.at(FIVE[at])] : []}
          mark={last && !finished ? { n: last.n, sign: name(last.n), wrong: !last.ok } : undefined}
          onTap={tap}
        />
      }
    >
      <Score
        notes={FIVE.map((n) => ({
          n,
          name: known.includes(n) ? name(n) : undefined,
          hidden: !known.includes(n) && n !== ask?.to,
        }))}
        look={(i) =>
          i === at ? 'on' : FIVE[i] === ask?.to ? 'next' : known.includes(FIVE[i]) ? 'have' : undefined
        }
        eight={eight}
        named
      />
      <Actions
        player={player}
        items={[
          {
            id: 'five',
            label: w('Hear them all', 'Ouvir todas', 'Oírlas todas'),
            off: !finished,
            run: () =>
              player.line(
                'five',
                FIVE.map((n) => tone(octave.at(n))),
                { gap: 0.42, ring: 0.5 },
              ),
          },
        ]}
      />
    </Page>
  );
}

/** "Two guide notes": C and G by sight, and the three between them. */
export default function GuideLesson() {
  const player = usePlayer();
  const { w, noteName } = useWords();
  const { runs } = usePlace('guide');
  const octave = useOctave(player);
  const name = (n: number) => noteName(atMidi(n));
  const [c, g] = GUIDES.map(name);
  return (
    <LessonFrame
      id="guide"
      player={player}
      screens={{
        meet: (props) => <Meet {...props} />,
        which: (props) => (
          <Quiz
            {...props}
            label={w('Which is it?', 'Qual é?', '¿Cuál es?')}
            ask={w('', '', '¿') + c + w(' or ', ' ou ', ' o ') + g + '?'}
            cards={deal(WHICH, runs, (n) => ({
              notes: [{ n }],
              shown: [{ n, name: name(n) }],
              options: [{ label: c }, { label: g }],
              right: GUIDES.indexOf(n),
              yes: w('Yes, ', 'Sim, ', 'Sí, ') + name(n),
              no: w('No, this is ', 'Não, é ', 'No, es ') + name(n),
            }))}
            hear={({ notes }) => player.line('card', [tone(octave.at(notes[0].n))], { ring: 1 })}
            more={w('Another note', 'Outra nota', 'Otra nota')}
            named
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={w('Read and play', 'Lê e toca', 'Lee y toca')}
            ask={w('Play what you see', 'Toca o que vês', 'Toca lo que ves')}
            copy={w('Only ', 'Só ', 'Solo ') + name(C) + w(' and ', ' e ', ' y ') + name(G) + '.'}
            notes={GUIDED}
            won={w('You can read two notes', 'Já lês duas notas', 'Ya lees dos notas')}
          />
        ),
        beside: (props) => <Beside {...props} />,
      }}
    />
  );
}
