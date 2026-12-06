import * as schema from 'schemawax';
import {choicesAsWritten, SearchParamDecoders} from '@navigation/search-params';

export type RetiredDecoders = Readonly<Record<string, schema.Decoder<string>>>;

export type Retiring = {
  readonly names: readonly string[];
  readonly decoders: RetiredDecoders;
  readonly asWritten: SearchParamDecoders<Record<string, string>>;
  readonly and: (other: Retiring) => Retiring;
};

export const retiring = (decoders: RetiredDecoders): Retiring => ({
  names: Object.keys(decoders),
  decoders,
  asWritten: choicesAsWritten.decodersOf(Object.keys(decoders)),
  and: other => retiring({...decoders, ...other.decoders})
});
