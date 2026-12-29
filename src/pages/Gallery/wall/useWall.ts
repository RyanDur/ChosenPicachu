import {useContext} from 'react';
import {Wall, WallContext} from './wallContext';

export const useWall = (): Wall => useContext(WallContext);
