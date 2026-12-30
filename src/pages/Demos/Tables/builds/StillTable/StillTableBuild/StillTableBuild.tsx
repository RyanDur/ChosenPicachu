import {FC} from 'react';
import {useControls} from '../../../../readerSettings/useControls';
import {numberSets} from '../numberSets';
import {StillTable} from '../StillTable';
import {TableSnapshotContext} from '../tableSnapshotContext';
import {useTableSnapshot} from '../useTableSnapshot';
import {marketRefusal} from '../../marketRefusal';
import {stillTableFrame} from '../vanilla';
import {FrameReportProvider, FrameSourceContext, PendingFrameGate, useReaderChoices} from '../../../frame';
import {TableFrame} from '../../../frame/TableFrame';
import {useMarketSnapshot} from './useMarketSnapshot';
import {worldBuild} from '../../../world';
import {NumberNote, SpokenWordsContext, spokenWords} from './NumberNote';
import {FrameNumberNote} from './FrameNumberNote';
import {pressedNumber} from '../../../pressedNumber';
import {TableFigure} from '../../../TableFigure';
import {usePressedNumber} from '../usePressedNumber';

const pressANumber = 'press a number to hear it as a screen reader says it';

const Refusal: FC = () =>
  <output className="paragraph">
    {useTableSnapshot().refused && marketRefusal}
  </output>;

const PressedNumberNote: FC = () => {
  const {rows} = useTableSnapshot();
  const said = usePressedNumber().pressed.mBind(number => pressedNumber.saidOf(number, rows));
  return <SpokenWordsContext value={spokenWords.of(said)}><NumberNote/></SpokenWordsContext>;
};

const ReactStillTable: FC = () => {
  const numbers = useReaderChoices().numbersOr('market');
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
    <FrameReportProvider>
      <TableFigure instruction={pressANumber}>
        <TableFrame><PendingFrameGate><StillTable/></PendingFrameGate></TableFrame>
        <FrameNumberNote/>
      </TableFigure>
    </FrameReportProvider>
  </FrameSourceContext>
});
