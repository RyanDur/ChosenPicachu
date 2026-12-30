import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {RowsFacts} from './rowsFacts';

type RowsFactsPosted = {readonly type: 'rowsFacts'; readonly facts: RowsFacts};

const names = schema.array(schema.string);

const message: schema.Decoder<RowsFactsPosted> = schema.object({
  required: {
    type: schema.literal('rowsFacts'),
    facts: schema.object({
      required: {held: names, handed: names},
      optional: {
        orderedBy: schema.object({
          required: {column: schema.string, direction: schema.oneOf(schema.literal('ascending'), schema.literal('descending'))}
        })
      }
    })
  }
});

const heard = (posted: unknown): Maybe<RowsFacts> => maybe(message.decode(posted)).map(({facts}) => facts);

const telling = (facts: RowsFacts): RowsFactsPosted => ({type: 'rowsFacts', facts});

export const rowsFactsMessage = {heard, telling};
