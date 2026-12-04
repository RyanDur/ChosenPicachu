import {useContext} from 'react';
import {Messages, PageMessages} from './PageMessages';

export const usePageMessages = (): Messages => useContext(PageMessages);
