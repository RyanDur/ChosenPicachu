import {Paths} from '@navigation';
import '@pages/Demos/DemosPage';

export const demosAt = (tab: string, search = ''): string => `${Paths.demos}${tab}/${search}`;

export const chartPageAt = (kind: string, search = ''): string => `${Paths.demos}charts/${kind}/${search}`;
