import {RaisedCard} from '../ReaderSettings';
import {raisedCardParam} from './raised-card-param';

const defaults: {raised: RaisedCard} = {raised: 'none'};

export const raisedCardChoice = {decoders: {raised: raisedCardParam}, defaults};
