import {FC, PropsWithChildren} from 'react';
import {maybe} from '@ryandur/sand';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';

const ToldLine: FC<PropsWithChildren<{label: string}>> = ({label, children}) =>
  <p className="paragraph"><span className="bold">{label}</span> {children}</p>;

const ArrangementHeld: FC = () =>
  <ToldLine label="The arrangement the store holds:">{useTableTold().arrangement.join(', ')}</ToldLine>;

const MeasuredAtTheGrab: FC = () =>
  <ToldLine label="Measured at the grab:">
    {maybe(useTableTold().measured).map(tableTold.measured).orElse('nothing yet. Press a header.')}
  </ToldLine>;

const MoveReported: FC = () =>
  <ToldLine label="The move report, which a screen reader announces:">
    {maybe(useTableTold().report).orElse('nothing yet')}
  </ToldLine>;

export const TableTold: FC = () => <>
  <ArrangementHeld/>
  <MeasuredAtTheGrab/>
  <MoveReported/>
</>;
