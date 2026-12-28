import {useContext} from 'react';
import {Paints, PagePaints} from './pagePaints';

export const usePagePaints = (): Paints => useContext(PagePaints);
