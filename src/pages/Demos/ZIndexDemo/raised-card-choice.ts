import {RaisedCard} from '../ReaderSettings';
import {raisedCardParam} from './raised-card-param';

const defaults: {'demos-raised': RaisedCard} = {'demos-raised': 'none'};

export const raisedCardChoice = {decoders: {'demos-raised': raisedCardParam}, defaults};
