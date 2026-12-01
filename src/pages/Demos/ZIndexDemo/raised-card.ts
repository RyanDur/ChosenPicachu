import * as schema from 'schemawax';
import {inOrder} from '../ReaderSettings';

export const raisedCard = schema.literalUnion(...inOrder.raisedCards);
