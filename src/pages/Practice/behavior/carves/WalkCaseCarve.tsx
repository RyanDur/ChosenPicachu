import {FC} from 'react';
import reducerSource from '@components/DragSortableTable/model/reducer.ts?sample';
import {Snippet, carve, lines} from '@pages/Demos/Recipe';

export const WalkCaseCarve: FC = () =>
  <Snippet label="TS" lines={[
    ...carve.between(reducerSource, 'columnMovedBeside: (moved)', 'columnWalkedTo: (walked)'), lines.blank,
    ...carve.between(reducerSource, 'const columnMoved = (state', "const to = action.type === 'columnWalkedTo'")
  ]}/>;
