export type Track<T> =
  | {readonly kind: 'passed'; readonly held: T}
  | {readonly kind: 'failed'};

const passed = <T>(held: T): Track<T> => ({kind: 'passed', held});
const failed: Track<never> = {kind: 'failed'};

const bind = <A, B>(track: Track<A>, check: (held: A) => Track<B>): Track<B> =>
  track.kind === 'passed' ? check(track.held) : failed;

export const tracks = {passed, failed, bind};
