/** What settings saves held until December 2026 for Classic alone: read by nothing now, and left out of the next save. */
export const GONE_WITH_CLASSIC = ['exploreCircleOpen', 'startHint', 'exploreDetail'];

/**
 * A frozen save as the app has written it since: the same bytes, without
 * those fields. (That a save which still holds them loads and imports with
 * everything else unchanged: wave1Fields.test.ts.)
 */
export function sinceClassic(raw: string): string {
  return JSON.stringify(JSON.parse(raw), (key, value: unknown) => (GONE_WITH_CLASSIC.includes(key) ? undefined : value));
}
