import * as schema from 'schemawax';
import {inOrder, RaisedCard} from '../readerSettings';

const defaults: {'demos-raised': RaisedCard} = {'demos-raised': 'none'};

export const raisedCardChoice = {decoders: {'demos-raised': schema.literalUnion(...inOrder.raisedCards)}, defaults};
