import {classes} from '@components';

export const wayRowLook = (chosen: boolean): string => classes.of('way muted-rule-above', chosen && 'field');
