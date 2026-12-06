import {FC, ReactElement} from 'react';
import {matchOn, some} from '@ryandur/sand';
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
import {chartKinds} from './chart-kinds';
import {chartsBook} from './charts-book';
import {useShownPart} from './useShownPart';

const matchPart = matchOn([
  chartsBook.drawTheChart, chartsBook.openASocket, chartsBook.joinThePast, chartsBook.groupTradesIntoBuckets,
  chartsBook.theWorkspace
]);

export const Room: FC = () =>
  useShownPart().mBind(part => chartKinds.is(part) ? some(<ChartPage kind={part}/>) : matchPart(part, {
    [chartsBook.drawTheChart]: (): ReactElement => <DrawTheChart/>,
    [chartsBook.openASocket]: (): ReactElement => <OpenASocket/>,
    [chartsBook.joinThePast]: (): ReactElement => <JoinThePast/>,
    [chartsBook.groupTradesIntoBuckets]: (): ReactElement => <GroupTradesIntoBuckets/>,
    [chartsBook.theWorkspace]: (): ReactElement => <TheWorkspace/>
  })).orElse(<PageWithParts>
    <ChartsIntroduction/>
    <Exhibit name={deskExhibit.name}>
      <ChartDesk/>
      <LeftOutLine/>
      <ExhibitFoot><strong className="bold">{`${deskExhibit.name}.`}</strong> {deskExhibit.says}</ExhibitFoot>
    </Exhibit>
  </PageWithParts>);
