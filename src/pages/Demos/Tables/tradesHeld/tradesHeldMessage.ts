import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {TradesHeld} from './tradesHeld';

type TradesHeldPosted = {readonly type: 'tradesHeld'; readonly trades: TradesHeld};

const message: schema.Decoder<TradesHeldPosted> = schema.object({
  required: {
    type: schema.literal('tradesHeld'),
    trades: schema.object({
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

const heard = (posted: unknown): Maybe<TradesHeld> => maybe(message.decode(posted)).map(({trades}) => trades);

const telling = (trades: TradesHeld): TradesHeldPosted => ({type: 'tradesHeld', trades});

export const tradesHeldMessage = {heard, telling};
