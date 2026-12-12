import {Paths} from '@navigation';
import '@pages/Demos/DemosPage';

export const demosAt = (topic: string, search = ''): string => `${Paths.demos}${topic}/${search}`;

export const chartPageAt = (kind: string, search = ''): string => `${Paths.demos}charts/${kind}/${search}`;
