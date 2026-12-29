import {FC} from 'react';
import bootSource from '@pages/Demos/Tables/frame/vanilla/ordering/orderingBoot.ts?sample';
import {Snippet, carve} from '@components/samples';

export const TableEventsCarve: FC = () =>
  <Snippet label="TS" lines={carve.between(bootSource, "table.addEventListener('column-moved'", "table.addEventListener('sorted'")}/>;
