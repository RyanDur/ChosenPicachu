import {FC} from 'react';
import actionsSource from '@components/DragSortableTable/model/actions.ts?sample';
import {Snippet, lines, carve} from '@pages/Demos/Recipe';

export const WalksCarve: FC = () => <Snippet label="TS" lines={[
  ...carve.between(actionsSource, "| {readonly type: 'columnWalkedTo'", "| {readonly type: 'columnWalkedTo'"),
  lines.aside('// …'),
  ...carve.between(actionsSource, "| {readonly type: 'rowWalkedTo'", "| {readonly type: 'rowWalkedTo'")
]}/>;
