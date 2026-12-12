import {classes} from '@components';

export const wayNameLook = (chosen: boolean): string =>
  classes.of('way-cell paragraph bold', chosen && 'muted-bar-beside');
