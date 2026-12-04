const isNameIn = <Keyed extends object>(record: Keyed) => (name: string): name is keyof Keyed & string =>
  Object.keys(record).includes(name);

export const keyed = {
  names: <Keyed extends object>(record: Keyed): readonly (keyof Keyed & string)[] =>
    Object.keys(record).filter(isNameIn(record))
};
