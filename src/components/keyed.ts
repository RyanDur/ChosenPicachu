type NameOf<Keyed> = keyof Keyed & string;

export const keyed = {
  // TypeScript types Object.keys as string[], because an object may hold more keys than its type names
  // oxlint-disable-next-line typescript/consistent-type-assertions
  names: <Keyed extends object>(record: Keyed): readonly NameOf<Keyed>[] => Object.keys(record) as NameOf<Keyed>[]
};
