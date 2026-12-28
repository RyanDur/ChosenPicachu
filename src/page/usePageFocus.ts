import {useContext} from 'react';
import {PageFocus} from './pageFocus';

export const usePageFocus = (): (() => boolean) => useContext(PageFocus);
