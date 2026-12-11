import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {RowsTold} from './rows-told';

type Told = {readonly type: 'rowsTold'; readonly told: RowsTold};

const names = schema.array(schema.string);

const message: schema.Decoder<Told> = schema.object({
  required: {
    type: schema.literal('rowsTold'),
    told: schema.object({
      required: {held: names, handed: names},
      optional: {
        orderedBy: schema.object({
          required: {column: schema.string, direction: schema.oneOf(schema.literal('ascending'), schema.literal('descending'))}
        })
      }
    })
  }
});

const heard = (posted: unknown): Maybe<RowsTold> => maybe(message.decode(posted)).map(({told}) => told);

const telling = (told: RowsTold): Told => ({type: 'rowsTold', told});

export const rowsToldMessage = {heard, telling};
