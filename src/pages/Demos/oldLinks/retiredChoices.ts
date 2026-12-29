import * as schema from 'schemawax';
import {choicesAsWritten, SearchParamDecoders} from '@navigation/searchParams';

type RetiredDecoders = Readonly<Record<string, schema.Decoder<string>>>;

export type RetiredChoices = {
  readonly names: readonly string[];
  readonly decoders: RetiredDecoders;
  readonly asWritten: SearchParamDecoders<Record<string, string>>;
  readonly and: (other: RetiredChoices) => RetiredChoices;
};

const from = (decoders: RetiredDecoders): RetiredChoices => ({
  names: Object.keys(decoders),
  decoders,
  asWritten: choicesAsWritten.decodersOf(Object.keys(decoders)),
  and: other => from({...decoders, ...other.decoders})
});

export const retiredChoices = {from};
