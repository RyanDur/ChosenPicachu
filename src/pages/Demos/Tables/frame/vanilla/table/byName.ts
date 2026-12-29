import {maybe, Maybe} from '@ryandur/sand';

type ByName<Size> = Readonly<Record<string, Size>>;

export const byName = <Part, Size>(
  names: readonly string[], parts: readonly Part[], sized: (part: Part) => Maybe<Size>
): ByName<Size> =>
  names.reduce<ByName<Size>>((sizes, name, at) =>
    maybe(parts[at]).mBind(sized).map(size => ({...sizes, [name]: size})).orElse(sizes), {});
