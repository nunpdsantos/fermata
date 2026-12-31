import { useRef } from 'react';
import { openTuner } from '../../components/tuner/tunerRequest';
import { useAppStore } from '../../state/store';
import { requestMetronome } from '../../state/metronomeRequest';
import { openLibrary, openSubject } from '../actions';
import { openExplore, setStudio, subjects, type Subject } from '../session';
import { leaveExplore } from '../ways';
import { useWords } from '../words';
import { Voice } from '../lesson/parts';
import { usePlayer } from '../lesson/usePlayer';
import { useSpot } from './useSpot';
import './front.css';

/**
 * Explore's first page: everything there is to play with, look at and read,
 * each with a few words on what it is for. Whatever is opened here comes back
 * here, with "Back" at its top.
 */
export default function Everything() {
  const { w, t, labels } = useWords();
  const player = usePlayer();
  const frame = useRef<HTMLDivElement>(null);
  useSpot('explore', frame);
  const about: Record<Subject, string> = {
    notes: w(
      'Find any note and its name',
      'Encontrar uma nota e o seu nome',
      'Encontrar una nota y su nombre',
    ),
    intervals: w(
      'How far apart two notes are',
      'A distância entre duas notas',
      'La distancia entre dos notas',
    ),
    chords: w('Notes heard together', 'Notas ouvidas ao mesmo tempo', 'Notas que suenan a la vez'),
    scales: w(
      'Notes in order, step by step',
      'Notas por ordem, passo a passo',
      'Notas en orden, paso a paso',
    ),
    keys: w(
      'Notes and chords that belong together',
      'Notas e acordes da mesma família',
      'Notas y acordes de la misma familia',
    ),
    progressions: w('Chords one after another', 'Acordes uns a seguir aos outros', 'Acordes uno tras otro'),
  };
  const { setView } = useAppStore.getState();
  const groups: readonly (readonly [string, readonly (readonly [string, string, () => void])[]])[] = [
    [
      w('Play', 'Tocar', 'Tocar'),
      [
        [
          w('Band', 'Banda', 'Banda'),
          w('Make up a tune over it', 'Inventar uma melodia com ela', 'Inventar una melodía con ella'),
          () => openExplore('along'),
        ],
        [
          w('Your song', 'A tua canção', 'Tu canción'),
          w('Make one from four chords', 'Fazer uma com quatro acordes', 'Hacer una con cuatro acordes'),
          () => openExplore('chords'),
        ],
      ],
    ],
    [
      w('See and hear', 'Ver e ouvir', 'Ver y oír'),
      subjects.map((s) => [
        labels[s],
        about[s],
        () => {
          openSubject(s);
          setStudio({ tools: true });
        },
      ]),
    ],
    [
      w('Learn and check', 'Aprender e testar', 'Aprender y comprobar'),
      [
        [
          w('Theory', 'Teoria', 'Teoría'),
          w('The why, in short lessons', 'O porquê, em aulas curtas', 'El porqué, en lecciones cortas'),
          openLibrary,
        ],
        [
          'Quiz',
          w('Quick questions, by topic', 'Perguntas rápidas, por tema', 'Preguntas rápidas, por tema'),
          () => setView('drill'),
        ],
        [
          t('tunerEntry.menuItem'),
          w('Tune your instrument', 'Afinar o teu instrumento', 'Afinar tu instrumento'),
          openTuner,
        ],
        [
          t('metronomeToolEntry.menuItem'),
          w('A steady beat to play to', 'Um tempo certo para tocar', 'Un pulso fijo para tocar'),
          requestMetronome,
        ],
      ],
    ],
  ];
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="explore">
      <div className="ft-scroll">
        <div className="ft-page">
          <h1 className="ft-question" tabIndex={-1}>
            {w('Choose anything', 'Escolhe à vontade', 'Elige lo que quieras')}
          </h1>
          {groups.map(([name, doors]) => (
            <section key={name} aria-label={name}>
              <h2>{name}</h2>
              <div className="ft-doors">
                {doors.map(([label, what, go]) => (
                  <button key={label} onClick={go}>
                    {label}
                    <small>{what}</small>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={leaveExplore}>
          <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
        </button>
      </nav>
      <Voice player={player} />
    </div>
  );
}
