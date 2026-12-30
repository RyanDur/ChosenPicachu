import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';

type NumberSaid = {readonly type: 'numberSaid'; readonly said?: string};

const message: schema.Decoder<NumberSaid> = schema.object({
  required: {type: schema.literal('numberSaid')},
  optional: {said: schema.string}
});

const heard = (posted: unknown): Maybe<Maybe<string>> => maybe(message.decode(posted)).map(({said}) => maybe(said));

const telling = (said: Maybe<string>): NumberSaid =>
  ({type: 'numberSaid', ...said.map(words => ({said: words})).orElse({})});

export const numberSaidMessage = {heard, telling};
