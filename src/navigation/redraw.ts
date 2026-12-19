import {flushSync} from 'react-dom';

const atOnce = (update: () => unknown): undefined => void flushSync(update);

export const redraw = {atOnce};
