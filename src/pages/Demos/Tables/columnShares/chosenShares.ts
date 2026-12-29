import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {columnShares} from './columnShares';

export type SharesChosen = {readonly type: 'readerChose'; readonly chose: {readonly shares: string}};

const message: schema.Decoder<SharesChosen> = schema.object({
  required: {
    type: schema.literal('readerChose'),
    chose: schema.object({required: {shares: columnShares.decoder}})
  }
});

const heard = (posted: unknown): Maybe<string> => maybe(message.decode(posted)).map(({chose}) => chose.shares);

const telling = (shares: string): SharesChosen => ({type: 'readerChose', chose: {shares}});

export const chosenShares = {heard, telling};
