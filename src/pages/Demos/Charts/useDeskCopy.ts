import {ActionDispatch, useContext} from 'react';
import {DeskCopy, DeskCopyChange} from './deskCopy';
import {deskCopying} from './deskCopying';

export const useDeskCopy = (): [DeskCopy, ActionDispatch<[DeskCopyChange]>] => useContext(deskCopying);
