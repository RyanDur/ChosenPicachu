export type DecodedChoices = Readonly<Partial<Record<string, string>>>;

export const decodedChoices = {
  pickedFrom: (names: readonly string[], decoded: DecodedChoices): DecodedChoices =>
    Object.fromEntries(names.map(name => [name, decoded[name]]))
};
