export type Checked<T> =
  | {readonly kind: 'passed'; readonly value: T}
  | {readonly kind: 'failed'};

const passed = <T>(value: T): Checked<T> => ({kind: 'passed', value});
const failed: Checked<never> = {kind: 'failed'};

const bind = <A, B>(result: Checked<A>, check: (value: A) => Checked<B>): Checked<B> =>
  result.kind === 'passed' ? check(result.value) : failed;

export const checked = {passed, failed, bind};
