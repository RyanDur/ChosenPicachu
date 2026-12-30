import {maybe, Maybe} from '@ryandur/sand';

type NamedSizes<Size> = Readonly<Record<string, Size>>;

export const namedSizes = <Part, Size>(
  names: readonly string[], parts: readonly Part[], sized: (part: Part) => Maybe<Size>
): NamedSizes<Size> =>
  names.reduce<NamedSizes<Size>>((sizes, name, at) =>
    maybe(parts[at]).mBind(sized).map(size => ({...sizes, [name]: size})).orElse(sizes), {});
