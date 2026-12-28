import { COLUMN, EAR, level, LISTEN, onWay, pads, read, stack, time } from './helpers/studioLevel';

/**
 * "New colours", the second level of grade 5 (release 38): `/?try=soft`,
 * `away`, `secondary`, `odd`, `colours`, `form`.
 */
level({
  soft: [stack('soft.add'), ['quiz'], EAR, read('soft.play'), time('soft.play', [60 / 66, 60 / 56, 60 / 46])],
  away: [['both'], EAR, COLUMN, ['quiz'], read('away.read'), time('away.time', [60 / 88, 60 / 72, 60 / 56])],
  // On the guitar A7 to D, which one hand can hold.
  secondary: (way) => [
    stack(way === 'piano' ? 'secondary.raise' : 'secondary.raise, guitar'),
    LISTEN,
    EAR,
    pads('secondary.line'),
    read(onWay(way, 'secondary.hand')),
    time(onWay(way, 'secondary.song')),
  ],
  odd: [['both'], EAR, ['quiz'], time('odd.tap'), read('odd.play'), time('odd.time')],
  colours: [['both'], ['both'], ['quiz'], EAR, read('colours.read'), time('colours.time')],
  form: [['both'], EAR, EAR, read('form.read'), time('form.time')],
});
