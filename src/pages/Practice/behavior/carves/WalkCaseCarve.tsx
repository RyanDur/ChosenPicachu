import {FC} from 'react';
import movesSource from '@components/DragSortableTable/model/moves.ts?sample';
import {Snippet, carve, lines} from '@components/samples';

export const WalkCaseCarve: FC = () =>
  <Snippet label="TS" lines={[
    ...carve.unit(movesSource, 'const columnsShoved = (state'), lines.blank,
    ...carve.unit(movesSource, 'const columnBeside = (state'), lines.blank,
    ...carve.between(movesSource, 'const columnWalked = (state', 'const shoved = columnsShoved(')
  ]}/>;
