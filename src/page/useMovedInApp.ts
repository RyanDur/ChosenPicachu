import {useContext} from 'react';
import {MovedInApp} from './MovedInApp';

export const useMovedInApp = (): boolean => useContext(MovedInApp);
