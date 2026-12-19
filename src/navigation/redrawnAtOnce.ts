import {flushSync} from 'react-dom';

export const redrawnAtOnce = (redraw: () => unknown): undefined => void flushSync(redraw);
