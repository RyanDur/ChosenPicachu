import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {NumbersShown, readerSettings, Widths} from '../../readerSettings';
import {columnOrder} from '../columnOrder';
import {rowOrder} from '../rowOrder';

export type ReaderChoices = {
  readonly widths: Widths;
  readonly numbers: NumbersShown;
  readonly columns?: string;
  readonly rows?: string;
  readonly ordered?: string;
  readonly shares?: string;
};

export type Chose = {readonly type: 'readerChose'; readonly chose: ReaderChoices};

const message: schema.Decoder<Chose> = schema.object({
  required: {
    type: schema.literal('readerChose'),
    chose: schema.object({
      required: {
        widths: readerSettings.decoders['demos-widths'],
        numbers: readerSettings.decoders['demos-numbers']
      },
      optional: {columns: columnOrder.decoder, rows: rowOrder.decoder, ordered: schema.string, shares: schema.string}
    })
  }
});

const heard = (posted: unknown): Maybe<ReaderChoices> => maybe(message.decode(posted)).map(({chose}) => chose);

const telling = (chose: ReaderChoices): Chose => ({type: 'readerChose', chose});

export const choicesMessage = {heard, telling};
