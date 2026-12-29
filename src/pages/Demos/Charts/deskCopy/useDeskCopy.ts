import {ActionDispatch, useContext} from 'react';
import {DeskCopy, DeskCopyChange} from './deskCopy';
import {DeskCopyContext} from './deskCopyContext';

export const useDeskCopy = (): [DeskCopy, ActionDispatch<[DeskCopyChange]>] => useContext(DeskCopyContext);
