import {classes} from '@components';

export const wayRowLook = (chosen: boolean): string => classes.of('muted-rule-above', chosen && 'field');
