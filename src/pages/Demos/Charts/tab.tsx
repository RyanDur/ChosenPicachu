import {FC, ReactElement} from 'react';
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

export const Room: FC = () =>
  useShownPart().either(
    (part): ReactElement => {
      if (chartKinds.is(part)) return <ChartPage kind={part}/>;
      switch (part) {
        case chartsBook.drawTheChart:
          return <DrawTheChart/>;
        case chartsBook.openASocket:
          return <OpenASocket/>;
        case chartsBook.joinThePast:
          return <JoinThePast/>;
        case chartsBook.groupTradesIntoBuckets:
          return <GroupTradesIntoBuckets/>;
        case chartsBook.theWorkspace:
          return <TheWorkspace/>;
      }
    },
    () => <PageWithParts>
      <ChartsIntroduction/>
      <Exhibit name={deskExhibit.name}>
        <ChartDesk/>
        <LeftOutLine/>
        <ExhibitFoot><strong className="bold">{`${deskExhibit.name}.`}</strong> {deskExhibit.says}</ExhibitFoot>
      </Exhibit>
    </PageWithParts>);
