/** When a finger came down, on `performance.now`'s clock: the screen may be told a little later. */
export const moment = (stamp: number) => {
  const now = performance.now();
  return stamp > 0 && stamp <= now && now - stamp < 500 ? stamp : now;
};
