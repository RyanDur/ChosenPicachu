import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {MessagesAtTheStart} from '../messagesAtTheStart';

export const useMessagesAtTheStart = (): number => maybe(useContext(MessagesAtTheStart)).either(start => start, () => {
  throw new Error('useMessagesAtTheStart is read outside MessagesAtTheStart');
});
