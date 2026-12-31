import {gameClock} from './gameClock';
import {useOpenGame} from './useOpenGame';

export const useHasClockStarted = (): boolean => gameClock.hasStarted(useOpenGame().played);
