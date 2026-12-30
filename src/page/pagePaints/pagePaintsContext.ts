import {createContext} from 'react';
import {instantPaints} from './instantPaints';

export type Paints = Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;

export const PagePaintsContext = createContext<Paints>(instantPaints);
