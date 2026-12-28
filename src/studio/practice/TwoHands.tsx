import { useEffect, useRef, useState } from 'react';
import { tone } from '../music';
import { useWords } from '../words';
import { Drum } from '../lesson/Drum';
import type { Look } from '../lesson/layOut';
import { Actions, Page, type StepProps } from '../lesson/parts';
import { beatUnder, countedIn, FEELS, starts, sung, together, type Score } from '../lesson/pulse';
import { gridOf, judgeTune, lengthOf, PACES, toldIn, type Played, type Reading } from '../lesson/staff';
import { useNearly } from '../lesson/useNearly';
import { useOctave } from '../lesson/useOctave';
import { Duo, type Duet, type Hand } from './Duo';

interface Props extends StepProps {
  label: string;
  ask: string;
  copy?: string;
  duets: readonly Duet[];
  /** What the learner taps; without any, both are only heard. */
  taps: readonly Hand[];
  /** The other line sounds; else it is the learner's to sing. */
  heard?: boolean;
  /** Else its first note at least is given, while the beat is counted in; and what was sung is held against the tune afterwards. */
  give?: boolean;
  /** The upper line is a tune. */
  staff?: boolean;
  won: string;
  wonCopy?: string;
  /** "Another rhythm". */
  more?: string;
  paces?: readonly number[];
}
/** The sound of each hand, where it is not a tune: one high, one low. */
const PITCH: Record<Hand, number> = { high: 72, low: 48 };
/** On a computer, a key for each hand, under the two first fingers. */
const KEYS: Record<string, Hand> = { KeyF: 'low', KeyJ: 'high' };
const barOf = ({ high }: Duet) => high.bar ?? 4;
const fine = () => window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;

/** Two lines at the same time: one tapped while the other sounds, both at once, or one sung over the other. */
export function TwoHands({
  player,
  done,
  label,
  ask,
  copy,
  duets,
  taps,
  heard,
  give,
  staff,
  won,
  wonCopy,
  more = '',
  paces = PACES,
}: Props) {
  const { w } = useWords();
  const nearly = useNearly();
  const octave = useOctave(player);
  const [round, setRound] = useState(0);
  const [read, setRead] = useState<Partial<Record<Hand, Reading>>>({});
  const [over, setOver] = useState(false);
  const [misses, setMisses] = useState(0);
  const [gap, setGap] = useState(paces[0]);
  const [keys] = useState(fine);
  /** Sung alone: the tune has been heard since, and by the learner's own ear it was the same, or not yet. */
  const [ear, setEar] = useState<'' | 'heard' | 'same' | 'off'>('');
  const played = useRef<Record<Hand, Played[]>>({ high: [], low: [] });
  const duet = duets[round];
  const { now } = player;
  const on = now.id === 'round';
  const at = on || now.id === 'tune' ? now.at : null;
  /** Nothing to do but listen. */
  const only = !taps.length;
  /** What is counted before it: a bar of its own, which the round before may not have had. */
  const leadOf = (d: Duet) => (only ? 0 : barOf(d));
  const listening = on && !only && (at === null || at < 0);
  const held = over && (only || taps.every((h) => read[h]?.good));
  /** The drum was right, and what was sung is still to be compared. */
  const comparing = held && !!give && ear !== 'same';
  const good = held && !comparing;
  const asked = comparing && !!ear && now.id !== 'tune';
  const last = round === duets.length - 1;
  const names: Record<Hand, string> = {
    high: w('R', 'D', 'D'),
    low: w('L', 'E', 'I'),
  };
  const judge = (hand: Hand, d: Duet, g: number) =>
    judgeTune(played.current[hand], d[hand], leadOf(d) * g, g, 'rhythm');
  const sound = (hand: Hand, d: Duet, g: number): Score => {
    const tune = staff && hand === 'high' ? d.high : { ...d[hand], notes: d[hand].notes.map((n) => n && 0) };
    const line = sung(tune, staff && hand === 'high' ? octave.low : PITCH[hand], g, 0.6);
    return {
      notes: line.notes.map((n) => ({ ...n, at: n.at + leadOf(d) * g })),
      at: line.at.map(() => undefined),
      length: line.length + leadOf(d) * g,
    };
  };
  const first = (d: Duet, g: number): Score => ({
    notes: [{ note: octave.tone(d.high.notes[0])!, at: 0, duration: 2 * g, volume: 0.6 }],
    at: [undefined],
    length: 2 * g,
  });
  function start(to: number, tried: number) {
    const d = duets[to];
    const pace = paces[Math.min(tried, paces.length - 1)] * FEELS[d.high.unit ?? 1].pace;
    nearly.begin();
    played.current = { high: [], low: [] };
    setRound(to);
    setMisses(tried);
    setRead({});
    setOver(false);
    setEar('');
    setGap(pace);
    const beats = Math.max(lengthOf(d.high), lengthOf(d.low));
    const others = (['high', 'low'] as const).filter((h) => heard && !taps.includes(h));
    const grid = toldIn({ beats: [...d.high.beats, ...d.low.beats] });
    player.phrase(
      'round',
      together(
        beatUnder(beats, leadOf(d), pace, d.high, grid),
        ...others.map((h) => sound(h, d, pace)),
        ...(give ? [first(d, pace)] : []),
      ),
      () => {
        setOver(true);
        const result = Object.fromEntries(taps.map((h) => [h, judge(h, d, pace)]));
        setRead(result);
        if (taps.some((h) => !result[h].good)) setMisses(tried + 1);
        else if (to === duets.length - 1 && !give) done();
      },
    );
  }
  /** The tune by itself, to hold against what was sung. */
  function compare(then: 'heard' | 'off') {
    const line = sung(duet.high, octave.low, gap, 0.6);
    setEar(then);
    player.phrase('tune', line);
  }
  function hit(hand: Hand, when: number) {
    player.strike(tone(PITCH[hand]), 0.25, 0.7);
    const t = (when - player.began()) / 1000;
    if (!on) return;
    if (t < (leadOf(duet) - 0.5 * gridOf(duet[hand])) * gap) return nearly.soon();
    played.current[hand] = [...played.current[hand], { t, n: 0 }];
    setRead({ ...read, [hand]: judge(hand, duet, gap) });
  }
  const tapped = useRef(hit);
  useEffect(() => {
    tapped.current = hit;
  });
  const two = taps.length > 1;
  useEffect(() => {
    if (!two) return;
    const key = (e: KeyboardEvent) => {
      const hand = KEYS[e.code];
      if (!hand || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      // The drum itself is pressed, so that it moves as it does under a finger.
      const drum = document.querySelector<HTMLElement>(`.ft-drums [data-hand="${hand}"] button`);
      drum?.dispatchEvent(new KeyboardEvent(e.type, { key: ' ', bubbles: true, cancelable: true }));
    };
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', key);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', key);
    };
  }, [two]);
  function look(hand: Hand, i: number): Look | undefined {
    const tune = duet[hand];
    const from = starts(tune.beats)[i];
    const sounds = at !== null && at >= from && at < from + tune.beats[i];
    if (now.id === 'tune' && hand === 'low') return undefined;
    if (taps.includes(hand)) {
      const how = read[hand]?.notes[i];
      if (how !== undefined) return how ? 'right' : 'wrong';
      if (over) return tune.notes[i] === null ? undefined : 'wrong';
      if (listening && !i) return 'next';
    }
    return sounds ? 'on' : undefined;
  }
  const count =
    at === null ? undefined : Math.floor(((at + leadOf(duet)) % barOf(duet)) / countedIn(duet.high.unit)) + 1;
  /** The hand to look at again, when it is only one of the two. */
  const off = over && two ? taps.filter((h) => !read[h]?.good) : [];
  /** What the one hand that taps did; of two, only whether either did anything. */
  const slip = nearly.say(
    (two ? taps.map((h) => read[h]).find((r) => r?.hits.length) : read[taps[0]]) ?? null,
  );
  const drum = (hand: Hand) => (
    <div key={hand} data-hand={hand}>
      <Drum
        call={on && !listening}
        hit={(when) => hit(hand, when)}
        label={
          two
            ? hand === 'high'
              ? w('Right hand', 'Mão direita', 'Mano derecha')
              : w('Left hand', 'Mão esquerda', 'Mano izquierda')
            : undefined
        }
      >
        {two ? names[hand] : (count ?? w('Tap', 'Bate', 'Toca'))}
      </Drum>
    </div>
  );
  return (
    <Page
      label={duets.length > 1 ? `${label} · ${round + 1} / ${duets.length}` : label}
      verdict={over && !only ? (held ? (ear === 'off' ? undefined : 'right') : 'wrong') : undefined}
      title={
        over ? (
          comparing && ear ? (
            asked ? (
              ear === 'off' ? (
                w('Sing it once more', 'Canta-a outra vez', 'Cántala otra vez')
              ) : (
                w('Was it the same?', 'Ficou igual?', '¿Ha salido igual?')
              )
            ) : (
              w('Listen', 'Ouve', 'Escucha')
            )
          ) : comparing ? (
            w('The rhythm held', 'O ritmo não falhou', 'El ritmo no ha fallado')
          ) : good ? (
            won
          ) : (
            slip.title
          )
        ) : listening ? (
          <>
            {w('Get ready', 'Prepara-te', 'Prepárate')}{' '}
            <span className="ft-lead" aria-hidden="true">
              {count}
            </span>
          </>
        ) : on && !only ? (
          w('Play!', 'Toca!', '¡Toca!')
        ) : (
          ask
        )
      }
      copy={
        comparing
          ? ear
            ? undefined
            : w(
                'Now hold your tune against this one.',
                'Agora compara a tua melodia.',
                'Ahora compara tu melodía.',
              )
          : good
            ? wonCopy
            : off.length === 1
              ? off[0] === 'high'
                ? w('Look at the right hand.', 'Atenção à mão direita.', 'Atención a la mano derecha.')
                : w('Look at the left hand.', 'Atenção à mão esquerda.', 'Atención a la mano izquierda.')
              : over && !good && !two
                ? slip.why
                : !on &&
                  !over &&
                  (two && keys ? w('Or press F and J.', 'Ou carrega em F e J.', 'O pulsa F y J.') : copy)
      }
      stage={
        <>
          <Duo key={round} duet={duet} staff={staff} look={look} names={staff ? undefined : names} />
          {!only && comparing && (
            <div
              className="ft-choices"
              role="group"
              aria-label={w('Was it the same?', 'Ficou igual?', '¿Ha salido igual?')}
              style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}
            >
              <button
                data-call={(asked && ear === 'heard') || undefined}
                disabled={!asked}
                onClick={() => {
                  setEar('same');
                  if (last) done();
                }}
              >
                {w('Yes', 'Sim', 'Sí')}
              </button>
              <button
                data-call={(asked && ear === 'heard') || undefined}
                disabled={!asked || ear === 'off'}
                onClick={() => compare('off')}
              >
                {w('Not yet', 'Ainda não', 'Aún no')}
              </button>
            </div>
          )}
          {!only && !comparing && (
            <div className="ft-drums" data-two={two || undefined}>
              {(['low', 'high'] as const).filter((h) => taps.includes(h)).map(drum)}
            </div>
          )}
        </>
      }
    >
      <Actions
        player={player}
        call={comparing ? !ear || (asked && ear === 'off') : !good || !last}
        items={[
          ...(comparing && ear !== 'off'
            ? [
                {
                  id: 'tune',
                  label: w('Hear the tune', 'Ouvir a melodia', 'Oír la melodía'),
                  run: () => compare('heard'),
                },
              ]
            : []),
          good && !last
            ? { id: 'round', label: more, run: () => start(round + 1, 0) }
            : {
                id: 'round',
                label: only
                  ? over
                    ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
                    : w('Listen', 'Ouvir', 'Escuchar')
                  : !over
                    ? w('Start', 'Começar', 'Empezar')
                    : held || misses >= paces.length
                      ? w('Again', 'Outra vez', 'Otra vez')
                      : w('Again, slower', 'Outra vez, mais devagar', 'Otra vez, más despacio'),
                run: () => start(round, held ? 0 : misses),
              },
        ]}
      />
    </Page>
  );
}
