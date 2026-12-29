import {useContext} from 'react';
import {PageFocusContext} from './pageFocusContext';

export const usePageFocus = (): (() => boolean) => useContext(PageFocusContext);
