import {classes} from '@components';

export const wayLook = {
  row: (chosen: boolean): string => classes.of('muted-rule-above', chosen && 'field'),
  name: (chosen: boolean): string => classes.of('way-cell paragraph bold', chosen && 'muted-bar-beside'),
  told: 'way-cell paragraph'
};
