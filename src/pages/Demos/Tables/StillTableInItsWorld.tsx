import {FC} from 'react';
import {useControls} from '../Controls';
import {numberSets, TableSnapshot, StillTable, useTableSnapshot} from './Builds/StillTable';
import {marketRefusal} from './Builds';
import {stillTableFrame} from './Builds/StillTable/Vanilla';
import {HearsTheFrame, TableFrame, TableFrameSource, UntilTheFrameStands} from './Frame';
import {useMarketSnapshot} from './useMarketSnapshot';
import {useChosenForTheTable} from './useChosenForTheTable';
import {dials} from '../ReaderSettings';
import {NumberSaid} from './NumberSaid';
import {NumberSaidByTheFrame} from './NumberSaidByTheFrame';
import {pressedNumber} from './pressedNumber';
import {TableWindow} from './TableWindow';
import {useFocusOnBack} from './useFocusOnBack';
import {usePressedNumber} from './usePressedNumber';

const pressANumber = 'press a number to hear it as a screen reader says it';

const Refusal: FC = () =>
  <output className="paragraph">
    {useTableSnapshot().refused && marketRefusal}
  </output>;

const SaidFromItsRows: FC = () => {
  const {rows} = useTableSnapshot();
  return <NumberSaid said={usePressedNumber().pressed.mBind(number => pressedNumber.saidOf(number, rows))}/>;
};

const ReactStillTable: FC = () => {
  useFocusOnBack();
  const numbers = useChosenForTheTable().numbersOr('market');
  return <TableSnapshot value={numberSets.shown(numbers, useMarketSnapshot())}>
    <TableWindow instruction={pressANumber}>
      <StillTable/>
      <Refusal/>
      <SaidFromItsRows/>
    </TableWindow>
  </TableSnapshot>;
};

export const StillTableInItsWorld: FC = () => dials.world(useControls().world, {
  react: () => <ReactStillTable/>,
  vanilla: () => <TableFrameSource value={stillTableFrame}>
    <HearsTheFrame>
      <TableWindow instruction={pressANumber}>
        <NumberSaidByTheFrame>
          <TableFrame><UntilTheFrameStands><StillTable/></UntilTheFrameStands></TableFrame>
        </NumberSaidByTheFrame>
      </TableWindow>
    </HearsTheFrame>
  </TableFrameSource>
});
