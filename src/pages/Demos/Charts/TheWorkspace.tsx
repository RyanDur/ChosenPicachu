import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {TabLink} from '@pages/Demos/TabLink';
import {DemoTopics} from '@pages/Demos';
import {PartTermLink} from '@pages/Demos/ZIndexDemo';
import {Exhibit, ExhibitFoot} from '@pages/Demos/Exhibit';
import {chartsBook} from './charts-book';
import {chartsBookPlace} from './place-in-the-book';
import {ChartDesk} from './ChartDesk';
import {DeskVerdict} from './DeskVerdict';
import {LeftOutEntry} from './LeftOutEntry';
import {LinkLine} from './LinkLine';
import {MessyDeskLink} from './MessyDeskLink';
import {CopyDeskLink} from './CopyDeskLink';
import {useDeskLink} from './useDeskLink';
import {deskExhibit} from './desk-exhibit';
import {DeskListing} from './DeskListing';
import {LabelThePrices} from './LabelThePrices';
import {TheSameAxes} from './TheSameAxes';
import {WorkingCode} from '../Recipe';
import '../Tutorials.css';
import '@pages/Demos/LittleWindow.css';
import './TheWorkspace.css';
import {dragSortBook} from '@pages/Demos/DragAndDrop';
import {DemoLink} from '@pages/Demos/DemoLink';

const keyboardPart = dragSortBook.theSameMovesFromTheKeyboard.address;

const bucketsPart = chartsBook.groupTradesIntoBuckets;

const pastPart = chartsBook.joinThePast;

export const TheWorkspace: FC = () => {
  const deskLink = useDeskLink().whole;
  return <ThePart value={chartsBookPlace.partOf(chartsBook.theWorkspace)}><PartSection>
    <PartItself>
      <PartOpening><p className="paragraph">{chartsBook.told[chartsBook.theWorkspace].says}</p></PartOpening>
      <section className="part-demo tutorials">
        <Exhibit name={deskExhibit.name}>
          <p className="paragraph">Each chart answers one question about the same trades. The price line shows where the
            price went. Pressure shows whether buyers or sellers took it there. Read one above the other, the two answer
            a question that neither answers alone: the price rose, and buyers drove it. The workspace is where a trader
            puts the charts they want to compare, in the order they want to read them.</p>
          <p className="paragraph">Two charts of the same trades have to agree. The price line and the candles draw
            from two things the store keeps: the live trades from the socket, and the past it fetched for each period.
            The pressure and the pie draw from the live trades alone. No chart keeps numbers of its own; each works
            them out every time it draws. The price line and the candles group trades with the same <code className="monospaced">bucketTrades</code>, from <DemoLink
            to={chartsBook.address(bucketsPart)}>part {chartsBook.ordinalOf(bucketsPart)}</DemoLink>, and join the
            fetched past to the live trades with the same <code className="monospaced">mergeLive</code>, from <DemoLink
            to={chartsBook.address(pastPart)}>part {chartsBook.ordinalOf(pastPart)}</DemoLink>. Set to the same
            period, they draw from the same candles, so they can’t disagree.</p>
          <p className="paragraph">We build it from parts the earlier tabs have already built, so this part does not go
            through them again. The + button opens a menu, and we built one in
            the <TabLink to={DemoTopics.zIndex}>Z-index tab</TabLink>. The price line and the candles each carry a
            second menu, the period menu, which picks the hour, the day or the week. Delete or Backspace removes the
            chart in focus, unless it is the only one on the desk, and focus moves to the next chart, or to the one
            before it when there is no next. Each chart moves by its grip, as the items in
            the <TabLink to={DemoTopics.dragAndDrop}>Drag sort tab</TabLink> do. The arrow keys and the report a
            screen reader hears are from <DemoLink to={keyboardPart}>its last part</DemoLink>.</p>
          <p className="paragraph">What is new is where the page keeps the layout. A page has to keep
            its <PartTermLink part="why-the-popover-wins">state</PartTermLink> somewhere: here, which charts are on
            the desk and in what order. We keep it in the address, after a
            question mark: <code className="monospaced unbroken">?demos-charts=candles,price</code>. Every change
            writes a new address, and the page draws whatever the address says.</p>
          <p className="paragraph">The address stores the state, and the browser already knows what to do with an
            address. A reload opens the same desk. A link sent to someone else opens the desk on their screen as it is
            on ours. A bookmark keeps the desk for another day. Many browsers share bookmarks between the devices we
            sign in on, so the desk follows us to each of them.</p>
          <p className="paragraph">The <TabLink to={DemoTopics.accordions}>dials</TabLink> on this site are
            kept the same way. Each dial is one entry in the
            address, so a link to a tutorial opens it with the dials where the sender left them.</p>
          <p className="desk-links paragraph"><MessyDeskLink/><CopyDeskLink key={deskLink.orElse('')}/></p>
          <figure className="desk-window little-window card hairline-outline rounded-corners">
            <figcaption className="little-bar caption uppercase field hairline-rule-below">The desk · press +, press ×,
              drag a grip, or focus a chart and press an arrow key</figcaption>
            <section className="little-view">
              <ChartDesk/>
            </section>
          </figure>
          <dl className="desk-result paragraph">
            <DeskVerdict/>
            <LeftOutEntry/>
            <dt className="desk-term bold">Back:</dt> <dd className="desk-says">an add, a removal, a move with the arrow keys
              and a chosen period each leave an earlier address to go back to. A drag leaves none.</dd>
            <LinkLine/>
          </dl>
          <ExhibitFoot><strong className="bold">{`${deskExhibit.name}.`}</strong> {deskExhibit.says}</ExhibitFoot>
        </Exhibit>
        <DeskListing/>
        <WorkingCode paths={[
          'src/pages/Demos/Charts/desk.ts',
          'src/pages/Demos/Charts/useDesk.ts',
          'src/pages/Demos/Charts/PeriodMenu.tsx',
          'src/pages/Demos/Charts/ChartDesk.tsx',
          'src/pages/Demos/Charts/useChartTravel.ts'
        ]}/>
        <LabelThePrices/>
        <TheSameAxes/>
      </section>
      <PartFoot/>
    </PartItself>
  </PartSection></ThePart>;
};
