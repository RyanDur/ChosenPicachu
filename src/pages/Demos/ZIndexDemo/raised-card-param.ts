import * as schema from 'schemawax';
import {inOrder} from '../ReaderSettings';

export const raisedCardParam = schema.literalUnion(...inOrder.raisedCards);
