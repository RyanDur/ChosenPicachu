import {useContext} from 'react';
import {WhereTheLogIs} from './Context';
import {TheLogsPlace} from './theLogsPlace';

export const useWhereTheLogIs = (): WhereTheLogIs => useContext(TheLogsPlace);
