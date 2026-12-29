import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';

type Told = {readonly type: 'numberSaid'; readonly said?: string};

const message: schema.Decoder<Told> = schema.object({
  required: {type: schema.literal('numberSaid')},
  optional: {said: schema.string}
});

const heard = (posted: unknown): Maybe<Maybe<string>> => maybe(message.decode(posted)).map(({said}) => maybe(said));

const telling = (said: Maybe<string>): Told =>
  ({type: 'numberSaid', ...said.map(words => ({said: words})).orElse({})});

export const numberSaidMessage = {heard, telling};
