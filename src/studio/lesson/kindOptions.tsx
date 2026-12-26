/** Kinds of chord to choose from; by eye, each with the half steps it is made of. */
export const kindOptions = <K extends string>(
  kinds: Record<K, readonly number[]>,
  word: Record<K, string>,
  look?: boolean,
) =>
  (Object.keys(kinds) as K[]).map((k) => {
    const name = word[k][0].toUpperCase() + word[k].slice(1);
    if (!look) return { label: name };
    const steps = kinds[k]
      .slice(1)
      .map((n, i) => n - kinds[k][i])
      .join(' + ');
    return {
      label: (
        <>
          {name}
          <small>{steps}</small>
        </>
      ),
      said: `${name}: ${steps}`,
    };
  });
