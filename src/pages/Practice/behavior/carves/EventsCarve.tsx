import {FC} from 'react';
import actionsSource from '@components/DragSortableTable/model/actions.ts?sample';
import marketActionsSource from '@components/market/marketActions.ts?sample';
import {carve, lines, Snippet} from '@components/samples';

const lifted = carve.between(actionsSource, "| {readonly type: 'lifted'", "| {readonly type: 'lifted'");
const dropped = carve.between(actionsSource, "| {readonly type: 'dropped'", "| {readonly type: 'dropped'");
const tradesArrived =
  carve.between(marketActionsSource, "| {readonly type: 'tradesArrived'", "| {readonly type: 'tradesArrived'");

export const EventsCarve: FC = () => <>
  <Snippet label="TS" lines={[...lifted, lines.aside('// …'), ...dropped]}/>
  <Snippet label="TS" lines={tradesArrived}/>
</>;
