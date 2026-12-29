import {FC} from 'react';
import {useControls} from '../../useControls';
import {numberSets, TableSnapshotContext, StillTable, useTableSnapshot} from '../builds/StillTable';
import {marketRefusal} from '../builds';
import {stillTableFrame} from '../builds/StillTable/vanilla';
import {FrameHeardProvider, FrameSourceContext, PendingFrameGate} from '../frame';
import {TableFrame} from '../frame/TableFrame';
import {useMarketSnapshot} from './useMarketSnapshot';
import {useChosenForTheTable} from '../useChosenForTheTable';
import {worldBuild} from '../world';
import {NumberNote} from '../NumberNote';
import {FrameNumberProvider} from '../FrameNumberProvider';
import {pressedNumber} from '../pressedNumber';
import {TableFigure} from '../TableFigure';
import {WordsSaidContext} from '../wordsSaidContext';
import {usePressedNumber} from '../usePressedNumber';
import {wordsSaid} from '../wordsSaid';

const pressANumber = 'press a number to hear it as a screen reader says it';

const Refusal: FC = () =>
  <output className="paragraph">
    {useTableSnapshot().refused && marketRefusal}
  </output>;

const PressedNumberNote: FC = () => {
  const {rows} = useTableSnapshot();
  const said = usePressedNumber().pressed.mBind(number => pressedNumber.saidOf(number, rows));
  return <WordsSaidContext value={wordsSaid.of(said)}><NumberNote/></WordsSaidContext>;
};

const ReactStillTable: FC = () => {
  const numbers = useChosenForTheTable().numbersOr('market');
  return <TableSnapshotContext value={numberSets.shown(numbers, useMarketSnapshot())}>
    <TableFigure instruction={pressANumber}>
      <StillTable/>
      <Refusal/>
      <PressedNumberNote/>
    </TableFigure>
  </TableSnapshotContext>;
};

export const StillTableBuild: FC = () => worldBuild.of(useControls().world, {
  react: () => <ReactStillTable/>,
  vanilla: () => <FrameSourceContext value={stillTableFrame}>
    <FrameHeardProvider>
      <TableFigure instruction={pressANumber}>
        <FrameNumberProvider>
          <TableFrame><PendingFrameGate><StillTable/></PendingFrameGate></TableFrame>
        </FrameNumberProvider>
      </TableFigure>
    </FrameHeardProvider>
  </FrameSourceContext>
});
