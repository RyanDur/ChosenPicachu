import {useContext} from 'react';
import {RaisedBannersContext} from './raisedBannersContext';

export const useRaisedBanners = () => useContext(RaisedBannersContext);
