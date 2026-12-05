import * as schema from 'schemawax';

export type RetiredAsked = Readonly<Partial<Record<string, string>>>;

export type RetiredDecoders = Readonly<Record<string, schema.Decoder<string>>>;

export type Retiring = {
  readonly names: readonly string[];
  readonly decoders: RetiredDecoders;
  readonly and: (other: Retiring) => Retiring;
};

export const retiring = (decoders: RetiredDecoders): Retiring => ({
  names: Object.keys(decoders),
  decoders,
  and: other => retiring({...decoders, ...other.decoders})
});
