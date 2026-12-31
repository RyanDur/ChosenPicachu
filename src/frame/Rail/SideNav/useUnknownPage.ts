import {useContext} from 'react';
import {UnknownPageContext} from '../../unknownPageContext';

export const useUnknownPage = (): boolean => useContext(UnknownPageContext);
