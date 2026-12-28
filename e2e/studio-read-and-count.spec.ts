import { COLUMN, EAR, level, read, stack, time } from './helpers/studioLevel';

/**
 * "Read and count", the second level of grade 3 (release 38): `/?try=grand`,
 * `clefs`, `sixth`, `gallop`, `trio`, `off`.
 */
level(
  {
    grand: [read('grand.meet'), ['quiz'], ['quiz'], read('grand.play'), read('grand.tune'), time('grand.tune')],
    clefs: [read('clefs.meet'), COLUMN, ['quiz'], read('clefs.play'), read('clefs.tune'), read('clefs.time'), time('clefs.time')],
    sixth: [stack('sixth.turn'), EAR, ['quiz'], ['watch'], read('sixth.play'), time('sixth.time')],
    gallop: [['watch'], ['both'], EAR, EAR, time('gallop.tap'), read('gallop.play'), time('gallop.play')],
    trio: [['both'], EAR, EAR, time('trio.tap'), read('trio.play'), time('trio.play', [60 / 54, 60 / 46, 60 / 38])],
    off: [['both'], EAR, ['quiz'], time('off.tap'), read('off.play'), time('off.play')],
  },
  { grand: [60, 60], clefs: [48, 48] },
);
