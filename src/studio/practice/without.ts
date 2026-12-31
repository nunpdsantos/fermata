import { create } from 'zustand';

/** They have said they have no instrument of their own: they are not asked twice. Not kept: another day they may. */
const useWithout = create<{ piano?: boolean; guitar?: boolean }>(() => ({}));
const way = (piano: boolean) => (piano ? 'piano' : 'guitar');
export const useHasNone = (piano: boolean) => !!useWithout((s) => s[way(piano)]);
export const hasOne = (piano: boolean, it: boolean) => useWithout.setState({ [way(piano)]: !it });
