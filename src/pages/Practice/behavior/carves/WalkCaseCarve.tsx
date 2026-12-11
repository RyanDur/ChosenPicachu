import {FC} from 'react';
import reducerSource from '@components/DragSortableTable/model/reducer.ts?sample';
import {Snippet, carve, lines} from '@pages/Demos/Recipe';

export const WalkCaseCarve: FC = () =>
  <Snippet label="TS" lines={[
    ...carve.unit(reducerSource, 'const columnsShoved = (state'), lines.blank,
    ...carve.unit(reducerSource, 'const columnBeside = (state'), lines.blank,
    ...carve.between(reducerSource, 'const columnWalked = (state', 'const shoved = columnsShoved(')
  ]}/>;
