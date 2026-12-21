import {FC} from 'react';
import reducersSource from '@components/store/reducers.ts?sample';
import {carve, lines, Snippet} from '@pages/Demos/Recipe';

const reducerType = [
  ...carve.unit(reducersSource, 'export type Reducer'), lines.blank,
  ...carve.unit(reducersSource, 'const combined =')
];

export const ReducerCarve: FC = () => <Snippet label="TS" lines={reducerType}/>;
