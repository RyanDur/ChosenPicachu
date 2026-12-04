function* namesIn<Keyed extends object>(keyed: Keyed): Generator<keyof Keyed & string> {
  for (const key in keyed) yield key;
}

export const keysOf = <Keyed extends object>(keyed: Keyed): readonly (keyof Keyed & string)[] => [...namesIn(keyed)];
