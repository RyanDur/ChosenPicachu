import {Dispatch, useContext} from 'react';
import {PageNamed} from './pageNaming';
import {PageNameDispatchContext} from './pageNameDispatchContext';

export const usePageNameDispatch = (): Dispatch<PageNamed> => useContext(PageNameDispatchContext);
