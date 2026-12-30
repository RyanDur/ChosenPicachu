import {matchOn} from '@ryandur/sand';
import {inOrder} from '../../readerSettings';

export const matchFoldType = matchOn([...inOrder.foldTypes]);
