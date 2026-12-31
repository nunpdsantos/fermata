import { useState } from 'react';
import { atMidi } from '../music';
import { useWords } from '../words';
import { Actions, Instrument, LessonFrame, Page, type StepProps } from './parts';
import { usePlace } from './place';
import { deal } from './cards';
import { Meet } from './Meet';
import { Quiz, ReadLine } from './reading';
import { Score } from './Score';
import { C, FIVE, G, GUIDED, GUIDES, NEAR_BY, WHICH } from './staff';
import { useEight, useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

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
              ? w('Go up one step from ', 'Sobe um passo desde o ', 'Sube un paso desde ')
              : w('Go down one step from ', 'Desce um passo desde o ', 'Baja un paso desde ')) +
            name(ask.from)
          : w('Now you have five notes', 'Já tens cinco notas', 'Ya tienes cinco notas')
      }
      copy={
        slip && ask
          ? w('That was ', 'Esse era o ', 'Ese era ') +
            name(last.n) +
            // Stopped at the black key, or the fret, between the two: on the staff it is one step, here it is two.
            ((last.n - octave.at(ask.from)) * (last.n - octave.at(ask.to)) < 0
              ? player.piano
                ? w('. One key further.', '. Uma tecla mais.', '. Una tecla más.')
                : w('. One fret further.', '. Mais um traste.', '. Un traste más.')
              : '.')
          : !found &&
            (player.piano
              ? w(
                  'From line to space: the next white key.',
                  'Da linha ao espaço: a branca seguinte.',
                  'De línea a espacio: la blanca siguiente.',
                )
              : w(
                  'From line to space: one or two frets.',
                  'Da linha ao espaço: um ou dois trastes.',
                  'De línea a espacio: uno o dos trastes.',
                ))
      }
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
                FIVE.map((n) => octave.tone(n)),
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
  const say = usePhrases();
  const octave = useOctave(player);
  const name = (n: number) => noteName(atMidi(n));
  const [c, g] = GUIDES.map(name);
  return (
    <LessonFrame
      id="guide"
      player={player}
      screens={{
        meet: (props) => (
          <Meet
            {...props}
            label={say.meet}
            notes={GUIDES}
            hints={[
              w(
                'It has a short line of its own.',
                'Tem uma linha curta só para ele.',
                'Tiene una línea corta para él.',
              ),
              w(
                'The clef curls round its line.',
                'A clave enrola-se na linha dele.',
                'La clave se enrosca en su línea.',
              ),
            ]}
            won={w('Your two guides', 'As tuas duas guias', 'Tus dos guías')}
            wonCopy={w(
              'From these two you can find the rest.',
              'A partir destas duas encontras as outras.',
              'A partir de estas dos encuentras las demás.',
            )}
            hear={w('Hear both', 'Ouvir as duas', 'Oír las dos')}
          />
        ),
        which: (props) => (
          <Quiz
            {...props}
            label={w('Which is it?', 'Qual é?', '¿Cuál es?')}
            ask={w('Is this ', 'Isto é ', '¿Es ') + c + w(' or ', ' ou ', ' o ') + g + '?'}
            cards={deal(WHICH, runs, (n) => ({
              notes: [{ n }],
              shown: [{ n, name: name(n) }],
              options: [{ label: c }, { label: g }],
              right: GUIDES.indexOf(n),
              yes: w('Yes, ', 'Sim, ', 'Sí, ') + name(n),
              no: w('No, this is ', 'Não, é ', 'No, es ') + name(n),
            }))}
            hear={({ notes }) => player.line('card', [octave.tone(notes[0].n)], { ring: 1 })}
            more={w('Another note', 'Outra nota', 'Otra nota')}
            named
            help
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={w('Read and play', 'Lê e toca', 'Lee y toca')}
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
