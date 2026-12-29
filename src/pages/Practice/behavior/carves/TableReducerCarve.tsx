import {FC} from 'react';
import reducerSource from '@components/DragSortableTable/model/reducer.ts?sample';
import {carve, Snippet} from '@components/samples';

const tableReducer = carve.between(reducerSource, 'const answering', 'tableActions.recognizes(action) ? answering');

export const TableReducerCarve: FC = () => <Snippet label="TS" lines={tableReducer}/>;
