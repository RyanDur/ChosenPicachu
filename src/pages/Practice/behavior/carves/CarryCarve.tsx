import {FC} from 'react';
import dragsSource from '@components/DragSortableTable/model/drags.ts?sample';
import {Snippet, carve} from '@components/samples';

export const CarryCarve: FC = () => <Snippet label="TS" lines={carve.unit(dragsSource, 'export type Carry')}/>;
