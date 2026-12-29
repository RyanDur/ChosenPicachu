import {FC} from 'react';
import tableStateSource from '@components/DragSortableTable/model/tableState.ts?sample';
import {Snippet, carve} from '@components/samples';

export const CarryCarve: FC = () => <Snippet label="TS" lines={carve.unit(tableStateSource, 'export type Carry')}/>;
