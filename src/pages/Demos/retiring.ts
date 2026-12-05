import * as schema from 'schemawax';

export type RetiredAsked = Readonly<Partial<Record<string, string>>>;

export type Retiring = {
  readonly names: readonly string[];
  readonly decoders: Readonly<Record<string, schema.Decoder<string>>>;
  readonly and: (other: Retiring) => Retiring;
};

export const retiring = (names: readonly string[]): Retiring => ({
  names,
  decoders: Object.fromEntries(names.map(name => [name, schema.string])),
  and: other => retiring([...names, ...other.names])
});
