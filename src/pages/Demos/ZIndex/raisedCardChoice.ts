import {RaisedCard} from '../readerSettings';
import {raisedCardParam} from './raisedCardParam';

const defaults: {'demos-raised': RaisedCard} = {'demos-raised': 'none'};

export const raisedCardChoice = {decoders: {'demos-raised': raisedCardParam}, defaults};
