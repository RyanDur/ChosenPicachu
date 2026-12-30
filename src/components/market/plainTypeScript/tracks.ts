export type Track<T> =
  | {readonly type: 'passed'; readonly held: T}
  | {readonly type: 'failed'};

const passed = <T>(held: T): Track<T> => ({type: 'passed', held});
const failed: Track<never> = {type: 'failed'};

const bind = <A, B>(track: Track<A>, check: (held: A) => Track<B>): Track<B> =>
  track.type === 'passed' ? check(track.held) : failed;

export const tracks = {passed, failed, bind};
