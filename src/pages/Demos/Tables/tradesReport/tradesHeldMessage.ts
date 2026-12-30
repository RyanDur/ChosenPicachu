import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {TradesReport} from './tradesReport';

type TradesHeld = {readonly type: 'tradesHeld'; readonly trades: TradesReport};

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

const heard = (posted: unknown): Maybe<TradesReport> => maybe(message.decode(posted)).map(({trades}) => trades);

const telling = (trades: TradesReport): TradesHeld => ({type: 'tradesHeld', trades});

export const tradesHeldMessage = {heard, telling};
