import * as schema from 'schemawax';
import {inOrder} from '../readerSettings';

export const raisedCardParam = schema.literalUnion(...inOrder.raisedCards);
