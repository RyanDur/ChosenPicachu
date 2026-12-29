import {useContext} from 'react';
import {Paints, PagePaintsContext} from './pagePaintsContext';

export const usePagePaints = (): Paints => useContext(PagePaintsContext);
