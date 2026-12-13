import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {TradesHeld} from './tradesHeld';

type Told = {readonly type: 'tradesHeld'; readonly told: TradesHeld};

const message: schema.Decoder<Told> = schema.object({
  required: {
    type: schema.literal('tradesHeld'),
    told: schema.object({
      required: {held: schema.number, cellsChanged: schema.number},
      optional: {
        delivered: schema.object({
          required: {
            tradeCount: schema.number,
            newest: schema.object({
              required: {takerSide: schema.oneOf(schema.literal('buy'), schema.literal('sell')), size: schema.number}
            })
          }
        })
      }
    })
  }
});

const heard = (posted: unknown): Maybe<TradesHeld> => maybe(message.decode(posted)).map(({told}) => told);

const telling = (told: TradesHeld): Told => ({type: 'tradesHeld', told});

export const tradesHeldMessage = {heard, telling};
