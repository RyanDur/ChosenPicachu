import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {Tabs} from './tabs';
import {ShownTabContext} from './shownTabContext';

export const useShownTab = (): Tabs => maybe(useContext(ShownTabContext)).either(tab => tab, () => {
  throw new Error('useShownTab is read outside ShownTabContext');
});
