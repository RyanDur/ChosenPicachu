import {matchOn} from '@ryandur/sand';
import {settingValues} from '../../readerSettings';

export const matchFoldType = matchOn([...settingValues.foldTypes]);
