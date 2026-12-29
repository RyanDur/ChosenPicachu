import {FC} from 'react';
import {useControls} from '../../Controls';
import {numberSets, TableSnapshot, StillTable, useTableSnapshot} from '../Builds/StillTable';
import {marketRefusal} from '../Builds';
import {stillTableFrame} from '../Builds/StillTable/Vanilla';
import {HearsTheFrame, TableFrameSource, FramePending} from '../Frame';
import {TableFrame} from '../Frame/TableFrame';
import {useMarketSnapshot} from './useMarketSnapshot';
import {useChosenForTheTable} from '../useChosenForTheTable';
import {dials} from '../../ReaderSettings';
import {NumberSaid} from '../NumberSaid';
import {FrameNumberProvider} from '../FrameNumberProvider';
import {pressedNumber} from '../pressedNumber';
import {TableWindow} from '../TableWindow';
import {TheWordsSaid} from '../theWordsSaid';
import {usePressedNumber} from '../usePressedNumber';
import {wordsSaid} from '../wordsSaid';

const pressANumber = 'press a number to hear it as a screen reader says it';

const Refusal: FC = () =>
  <output className="paragraph">
    {useTableSnapshot().refused && marketRefusal}
  </output>;

const SaidFromItsRows: FC = () => {
  const {rows} = useTableSnapshot();
  const said = usePressedNumber().pressed.mBind(number => pressedNumber.saidOf(number, rows));
  return <TheWordsSaid value={wordsSaid.of(said)}><NumberSaid/></TheWordsSaid>;
};

const ReactStillTable: FC = () => {
  const numbers = useChosenForTheTable().numbersOr('market');
  return <TableSnapshot value={numberSets.shown(numbers, useMarketSnapshot())}>
    <TableWindow instruction={pressANumber}>
      <StillTable/>
      <Refusal/>
      <SaidFromItsRows/>
    </TableWindow>
  </TableSnapshot>;
};

export const StillTableBuild: FC = () => dials.world(useControls().world, {
  react: () => <ReactStillTable/>,
  vanilla: () => <TableFrameSource value={stillTableFrame}>
    <HearsTheFrame>
      <TableWindow instruction={pressANumber}>
        <FrameNumberProvider>
          <TableFrame><FramePending><StillTable/></FramePending></TableFrame>
        </FrameNumberProvider>
      </TableWindow>
    </HearsTheFrame>
  </TableFrameSource>
});
