import { useCallback, useEffect, useRef, useState } from 'react';
import { useBackLayer } from '../../state/appHistory';
import { ReadHands } from '../lesson/BothHands';
import { wholeOf, type Hand } from '../lesson/duet';
import { useFresh } from '../lesson/fresh';
import { Page, Voice } from '../lesson/parts';
import { Slips } from '../lesson/place';
import { forget } from '../lesson/stay';
import { ReadLine } from '../lesson/reading';
import { usePlayer } from '../lesson/usePlayer';
import { useNewcomerSolfege } from '../newcomer';
import { seeded } from '../practice/make';
import { GRADES, type Grade } from '../practice/skills';
import { useWords } from '../words';
import { LEVELS } from './course';
import { placeAt, placedAt, showPlacing, skipTune, startAt } from './front';
import { GradeRow } from './Grades';
import { lineFor, MISSES, startsIn } from './gradeLines';
import { useGraded, useTitleFirst } from './useWay';
import './front.css';

const BOTH: readonly Hand[] = ['right', 'left'];
const fresh = () => Math.floor(Math.random() * 2 ** 32);
/** Notes missed in this line before the page was opened again. */
const missedIn = (way: string, grade: number, seed: number) => {
  const at = placedAt();
  return (at?.way === way && at.grade === grade && at.seed === seed && at.slips) || 0;
};

/**
 * "Find my level", for whoever plays already: how, in one question; for those
 * who read music a line a grade, going up while it is played with one slip at
 * most; and the grade to begin in, which is theirs to change.
 */
export default function Placement() {
  const { w } = useWords();
  const player = usePlayer();
  useNewcomerSolfege();
  /** The grade whose line is being read; nought while the question is asked, and once there is an answer. */
  const [from] = useState(placedAt);
  const [grade, setGrade] = useState<Grade | 0>(from?.grade ?? 0);
  /** How many grades were read; null until it is known. */
  const [read, setRead] = useState<number | null>(from?.read ?? null);
  /** What its line is drawn with: the page opened again has the same one, and what was missed in it. */
  const [seed, setSeed] = useState(() => from?.seed ?? fresh());
  /** The line that ended it was left by its slips, and not with "Too hard". */
  const [missed, setMissed] = useState(!!from?.missed);
  const [picked, pick] = useState<Grade | null>(from?.picked ?? null);
  const way = player.piano ? 'piano' : 'guitar';
  // Opened again, it goes on from the line it was at.
  useEffect(
    () =>
      placeAt({
        ...{ grade, read, seed, way, slips: missedIn(way, grade, seed) },
        ...(missed && { missed }),
        ...(picked && { picked }),
      }),
    [way, grade, read, seed, missed, picked],
  );
  const [done, setDone] = useState(false);
  /** Notes missed in the line that is on. */
  const slips = useRef({ of: '', n: 0 });
  const [asked, ask] = useState<{ of: string; its: ReturnType<typeof lineFor> } | null>(null);
  const screen = read !== null ? 'level' : grade ? `line.${grade}` : 'ask';
  const page = useTitleFirst(screen);
  const frame = useFresh<HTMLDivElement>(screen);
  const graded = useGraded();
  /** To the line of a grade, or past the last of them to the answer. */
  const to = (next: number) => {
    player.stop();
    forget();
    setRead(null);
    setMissed(false);
    pick(null);
    slips.current = { of: '', n: 0 };
    setDone(false);
    if (next > GRADES.length) return end(GRADES.length);
    setGrade(next as Grade);
    const drawn = fresh();
    setSeed(drawn);
    ask({ of: way + next, its: lineFor(next as Grade, way, seeded(drawn)) });
  };
  const end = (read: number) => {
    player.stop();
    setGrade(0);
    setRead(read);
  };
  // The other instrument was asked for on the way: the same grade, written for that one. Or the page was opened again.
  if (grade && asked?.of !== way + grade) {
    setDone(false);
    ask({ of: way + grade, its: lineFor(grade, way, seeded(seed)) });
  }
  const slip = useCallback(() => {
    const { of, n } = slips.current;
    const line = way + grade;
    // Opened again in the middle of a line, what was missed in it before still counts.
    slips.current = { of: line, n: (of === line ? n : missedIn(way, grade, seed)) + 1 };
    placeAt({ grade, read: null, seed, way, slips: slips.current.n });
    if (slips.current.n <= MISSES || !grade) return;
    setMissed(true);
    end(grade - 1);
    // `end` only sets what is said here and stops the sound.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grade, way, seed]);
  const word = w('Grade ', 'Grau ', 'Grado ');
  const title = w('Find my level', 'Encontrar o meu nível', 'Encontrar mi nivel');
  const start = picked ?? startsIn(read ?? 0);
  const its = asked?.its;
  const common = {
    player,
    done: () => setDone(true),
    label: word + grade,
    alone: true,
    won: w('That is grade ', 'Isso é o grau ', 'Eso es el grado ') + grade,
    copy: (
      <>
        {its && 'hands' in its
          ? w('Together, or one after the other.', 'Juntas, ou uma de cada vez.', 'Juntas, o una tras otra.')
          : w('At your own pace.', 'Ao teu ritmo.', 'A tu ritmo.')}{' '}
        {w('A second slip ends it.', 'Ao segundo erro, acaba.', 'Al segundo fallo, termina.')}
      </>
    ),
    wonCopy: [
      w(
        'Next, a line with sharps or flats.',
        'A seguir, com sustenidos ou bemóis.',
        'Ahora, con sostenidos o bemoles.',
      ),
      player.piano
        ? w('Next, both hands.', 'A seguir, as duas mãos.', 'Ahora, las dos manos.')
        : w('Next, melody and bass.', 'A seguir, melodia e baixo.', 'Ahora, melodía y bajo.'),
      w('Next, the bass moves too.', 'A seguir, o baixo também anda.', 'Ahora, el bajo también se mueve.'),
      w('Next, the last one.', 'A seguir, a última.', 'Ahora, la última.'),
      '',
    ][grade ? grade - 1 : 4],
  };
  const ways: readonly [string, string, () => void][] = [
    [
      w('I read music', 'Leio música', 'Leo música'),
      w(
        'A short line a grade. Three minutes.',
        'Uma linha curta por grau. Três minutos.',
        'Una línea corta por grado. Tres minutos.',
      ),
      () => to(1),
    ],
    [
      w('By ear, or with chords', 'De ouvido ou com acordes', 'De oído o con acordes'),
      w(
        'Four chords of a song, and why they fit.',
        'Quatro acordes de uma canção, e porque encaixam.',
        'Cuatro acordes de una canción, y por qué encajan.',
      ),
      skipTune,
    ],
    [
      w('I play, and want to read', 'Toco e quero aprender a ler', 'Toco y quiero aprender a leer'),
      w(
        'From the staff and its first notes.',
        'A partir da pauta e das primeiras notas.',
        'Desde el pentagrama y sus primeras notas.',
      ),
      () => startAt(1, 'staff'),
    ],
  ];
  const under = !!grade || read !== null;
  const back = () => {
    if (!under) return showPlacing(false);
    player.stop();
    forget();
    setGrade(0);
    setRead(null);
    pick(null);
  };
  // The phone's own Back goes where this one does: from a line or the answer to the question.
  // Opened again on a line, it waits for the page that holds it: the way out of that one lies under this.
  const [here, setHere] = useState(false);
  useEffect(() => setHere(true), []);
  useBackLayer(here && under, back);
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="place" data-screen={screen}>
      <div className="ft-scroll" ref={page} key={screen}>
        {read !== null ? (
          <div className="ft-page">
            <section className="ft-controls">
              <div className="ft-context">
                <p className="ft-overline">{w('Your level', 'O teu nível', 'Tu nivel')}</p>
              </div>
              <h1 className="ft-question" tabIndex={-1} data-verdict={read ? 'right' : undefined}>
                {!!read && <i aria-hidden="true">✓</i>}
                {!read && start > 1
                  ? w('You chose grade ', 'Escolheste o grau ', 'Has elegido el grado ') + start
                  : !read
                    ? w('Start with the staff', 'Começa pela pauta', 'Empieza por el pentagrama')
                    : read === GRADES.length
                      ? w('You read all five', 'Leste os cinco graus', 'Has leído los cinco')
                      : w('You read grade ', 'Já lês o grau ', 'Ya lees el grado ') + read}
              </h1>
              <p className="ft-copy">
                {!read && start > 1
                  ? w('That line was grade 1.', 'Aquela linha era do grau 1.', 'Esa línea era del grado 1.')
                  : !read
                    ? w(
                        'Grade 1 teaches how to read that line.',
                        'O grau 1 ensina a ler aquela linha.',
                        'El grado 1 enseña a leer esa línea.',
                      )
                    : read === GRADES.length
                      ? w(
                          'Grade 5 is the last one here.',
                          'O grau 5 é o último que há aqui.',
                          'El grado 5 es el último que hay aquí.',
                        )
                      : w(
                          'Lines like the last one are grade ',
                          'Linhas como a última são do grau ',
                          'Líneas como la última son del grado ',
                        ) +
                        (read + 1) +
                        '.'}{' '}
                {missed &&
                  w('The second slip ended it.', 'O segundo erro acabou-a.', 'El segundo fallo la terminó.')}
              </p>
              <button
                className="ft-go"
                data-call
                onClick={() => (read || start > 1 ? startAt(start) : startAt(1, 'staff'))}
              >
                {w('Start in grade ', 'Começar no grau ', 'Empezar en el grado ') + start}
              </button>
              {read < GRADES.length && (
                <button className="ft-link ft-retry" onClick={() => to(read + 1)}>
                  {w('Another line of grade ', 'Outra linha do grau ', 'Otra línea del grado ') + (read + 1)}{' '}
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </section>
            <section className="ft-ends" aria-label={w('Another grade', 'Outro grau', 'Otro grado')}>
              <GradeRow now={start} count={graded} pick={pick} />
              <ul className="ft-levels">
                {LEVELS.filter((l) => l.grade === start).map(({ name, end }) => (
                  <li key={name[0]} className="ft-level">
                    <b aria-hidden="true">♪</b>
                    <span>
                      {w(...name)}
                      <small>{w(...end)}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        ) : grade && its ? (
          <Slips.Provider value={slip}>
            {'line' in its ? (
              <ReadLine key={asked.of} {...common} {...its.line} />
            ) : (
              <ReadHands
                key={asked.of}
                {...common}
                lines={its.hands}
                whole={wholeOf(its.hands)}
                hands={BOTH}
              />
            )}
          </Slips.Provider>
        ) : (
          <Page label={title} title={w('How do you play?', 'Como tocas?', '¿Cómo tocas?')} stage={null}>
            <div className="ft-ways">
              {ways.map(([name, about, go]) => (
                <button key={name} onClick={go}>
                  {name}
                  <small>{about}</small>
                </button>
              ))}
            </div>
          </Page>
        )}
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={back}>
          <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
        </button>
        {!!grade &&
          (done ? (
            <button data-ready onClick={() => to(grade + 1)}>
              {w('Next', 'Seguinte', 'Siguiente')} <span aria-hidden="true">›</span>
            </button>
          ) : (
            <button data-skip onClick={() => end(grade - 1)}>
              {w('Too hard', 'Difícil demais', 'Demasiado difícil')}
            </button>
          ))}
      </nav>
      <Voice player={player} />
    </div>
  );
}
