import { COLUMN, duet, EAR, hunt, level, onWay, pads, read, time } from './helpers/studioLevel';

/**
 * "Ways to play", the second level of grade 4 (release 38): `/?try=touch`,
 * `shift`, `broken`, `round`, `penta`, `blues`.
 */
level({
  touch: [
    ['both'],
    ['both'],
    ['quiz'],
    EAR,
    read('touch.play'),
    time('touch.time', [60 / 58, 60 / 50, 60 / 42]),
  ],
  shift: [read('shift.one'), hunt('shift.two'), ['quiz'], read('shift.three'), time('shift.time')],
  // At the end both hands on the piano; on the guitar the tune, over the app's left hand.
  broken: (way) => [
    ['both'],
    ['quiz'],
    read('broken.left'),
    read('broken.right'),
    way === 'piano' ? duet(way, 'broken.time', 1.5) : time('broken.right'),
  ],
  round: [read('round.tune'), ['both'], EAR, time('round.tune'), time('round.second')],
  penta: [read('penta.climb'), ['both'], COLUMN, EAR, read('penta.play'), time('penta.time')],
  blues: (way) => [
    read('blues.climb'),
    EAR,
    pads('blues.bars'),
    read(onWay(way, 'blues.walk')),
    time(onWay(way, 'blues.time')),
    read('blues.read'),
    time('blues.solo'),
  ],
});
