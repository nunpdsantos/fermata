import { COLUMN, EAR, hunt, level, pads, read, strum, time } from './helpers/studioLevel';

/**
 * "Ways to play", the second level of grade 4 (release 38): `/?try=touch`,
 * `shift`, `broken`, `round`, `penta`, `blues`.
 */
level({
  touch: [['both'], ['both'], ['quiz'], EAR, read('touch.play'), time('touch.time', [60 / 58, 60 / 50, 60 / 42])],
  shift: [read('shift.one'), hunt('shift.two'), ['quiz'], read('shift.three'), time('shift.time')],
  broken: [['both'], ['quiz'], read('broken.left'), read('broken.right'), time('broken.right')],
  round: [read('round.tune'), ['both'], EAR, time('round.tune'), time('round.second')],
  penta: [read('penta.climb'), ['both'], COLUMN, EAR, read('penta.play'), time('penta.time')],
  blues: [read('blues.climb'), EAR, pads('blues.bars'), strum('blues.bars'), read('blues.read'), time('blues.solo')],
});
