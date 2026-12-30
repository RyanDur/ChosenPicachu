import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {TradesFacts} from './tradesFacts';

type TradesHeld = {readonly type: 'tradesHeld'; readonly trades: TradesFacts};

const message: schema.Decoder<TradesHeld> = schema.object({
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

const heard = (posted: unknown): Maybe<TradesFacts> => maybe(message.decode(posted)).map(({trades}) => trades);

const telling = (trades: TradesFacts): TradesHeld => ({type: 'tradesHeld', trades});

export const tradesHeldMessage = {heard, telling};
