import {TabLink} from '@pages/Demos/TabLink';
import {FC} from 'react';
import {DemoTopics} from '@pages/Demos';
import {dragSortBook} from '@pages/Demos/DragAndDrop';
import {DemoLink} from '@pages/Demos/DemoLink';

const keyboardPart = dragSortBook.theSameMovesFromTheKeyboard.address;

export const ChartsIntroduction: FC = () =>
  <header className="tab-introduction">
    <p className="paragraph">A live chart draws numbers that are still arriving. The charts on this page follow every
      trade of bitcoin for US dollars on Coinbase, an exchange where it is bought and sold, as the trades happen.</p>
    <p className="paragraph">This tab assumes what three earlier tabs teach.
      The <TabLink to={DemoTopics.accordions}>accordions tab</TabLink> defines a class.
      The <TabLink to={DemoTopics.zIndex}>z-index tab</TabLink> explains a popover, a component and its state.
      The <DemoLink to={keyboardPart}>drag sort tab</DemoLink> moves an item by its grip and by the arrow keys.
      The rest is new here.</p>
    <p className="paragraph">Drawing is the easy part. The hard parts are in the data. Trades arrive faster than anyone
      can read them. The past has to be fetched and joined to what is arriving now. And two charts of the same trades
      must not disagree.</p>
    <p className="paragraph">I take a chart to be arithmetic over data the page already holds, so there is no chart
      library here. The page holds one live feed, a connection that delivers each trade as it happens, and the
      past, fetched for each period, the stretch of time a chart shows. Each chart is worked out from those every time
      the page redraws.</p>
    <p className="paragraph">By the end you can draw four charts from one feed. The first is a live line.
      The second is candles, which show where the price opened and closed and how far it reached in each bucket of time.
      The last two show who is buying and who is selling. You can
      also let a reader add, move and remove charts, and keep the desk in the address. The exhibit below starts with
      one chart, the price line. Press + to add another.</p>
  </header>;
