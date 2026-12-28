import { useWords } from '../words';

/** What the two hands are called: on the guitar they are the fingers and the thumb of one. */
export const useHandNames = (piano: boolean) => {
  const { w } = useWords();
  return piano
    ? {
        right: w('Right hand', 'Mão direita', 'Mano derecha'),
        left: w('Left hand', 'Mão esquerda', 'Mano izquierda'),
        both: w('Both hands', 'As duas mãos', 'Las dos manos'),
      }
    : {
        right: w('Fingers', 'Dedos', 'Dedos'),
        left: w('Thumb', 'Polegar', 'Pulgar'),
        both: w('Fingers and thumb', 'Dedos e polegar', 'Dedos y pulgar'),
      };
};
