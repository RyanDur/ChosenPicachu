import {FC, ReactElement} from 'react';
import {matchOn} from '@ryandur/sand';
import {PageWithParts} from '../PageWithParts';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import {ChartsIntroduction} from './Introduction';
import {ChartDesk} from './ChartDesk';
import {LeftOutLine} from './LeftOutLine';
import {deskExhibit} from './desk-exhibit';
import {ChartPage} from './ChartPage';
import {DrawTheChart} from './DrawTheChart';
import {OpenASocket} from './OpenASocket';
import {JoinThePast} from './JoinThePast';
import {GroupTradesIntoBuckets} from './GroupTradesIntoBuckets';
import {TheWorkspace} from './TheWorkspace';
import {chartsBook} from './charts-book';
import {useShownPart} from './useShownPart';

const matchPart = matchOn([...chartsBook.all]);

export const Room: FC = () => useShownPart().whenShown(part => matchPart(part, {
  [chartsBook.drawTheChart]: (): ReactElement => <DrawTheChart/>,
  [chartsBook.openASocket]: (): ReactElement => <OpenASocket/>,
  [chartsBook.joinThePast]: (): ReactElement => <JoinThePast/>,
  [chartsBook.groupTradesIntoBuckets]: (): ReactElement => <GroupTradesIntoBuckets/>,
  price: (): ReactElement => <ChartPage kind="price"/>,
  candles: (): ReactElement => <ChartPage kind="candles"/>,
  pressure: (): ReactElement => <ChartPage kind="pressure"/>,
  pie: (): ReactElement => <ChartPage kind="pie"/>,
  [chartsBook.theWorkspace]: (): ReactElement => <TheWorkspace/>
}), <PageWithParts>
  <ChartsIntroduction/>
  <Exhibit name={deskExhibit.name}>
    <ChartDesk/>
    <LeftOutLine/>
    <ExhibitFoot><strong className="bold">{`${deskExhibit.name}.`}</strong> {deskExhibit.says}</ExhibitFoot>
  </Exhibit>
</PageWithParts>);
