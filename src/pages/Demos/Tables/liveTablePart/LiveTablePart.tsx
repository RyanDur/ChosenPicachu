import {FC} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '@pages/Demos/Charts/partPages';
import {AcceptanceExamples, PartStory, TraderPreview} from '../stories';
import {Term} from '../Term';
import {PartLink} from '@pages/Demos/ZIndex/partLinks';
import {LiveExhibit} from './LiveExhibit';
import {LiveTableBuild} from '../builds/LiveTable/LiveTableBuild';
import {LiveTableListings} from './LiveTableListings';
import {tablesBook} from '../partPages';

const stillPart = 'the-still-table';
const socketPart = 'open-a-socket';

const opening = <>
  <p className="paragraph">Part {tablesBook.ordinalOf(stillPart)} filled the table once, from one call to the exchange
    for its last thousand trades. The store’s first load is that same call. What this part adds is the feed: the trades
    that keep arriving after it, from the same feed the charts
    draw. <DemoLink to={chartsBook.addressOf(socketPart)}>Charts
      part {chartsBook.ordinalOf(socketPart)}</DemoLink> opens the socket and checks each message, so this part does not
    build it again.</p>
  <p className="paragraph">What is new here is where a trade goes once it has passed its checks. State is the values a
    page holds and draws from, as taught in the z-index part <PartLink part="why-the-popover-wins"/>. This page keeps
    its state in a <Term word="store">store</Term>: one plain object that holds the state and answers when asked.
    Nothing writes to the store directly. The socket tells it what happened with an <Term word="action">action</Term>, a
    small record such as “a trade arrived”, and the store works out its next state from that.</p>
  <p className="paragraph">The table never hears from the socket. It asks the store for its rows, and the store works
    the rows out from the trades it holds. For each lookback it counts the trades, splits the buys from the sells, adds
    up the volume, and finds the vwap and the first and last price. A lookback is measured back from the newest trade,
    so “this minute” is every trade less than a minute older than the newest one.</p>
  <p className="paragraph">Each time the state changes, we write the rows into the table, and only into the cells whose
    number or mark changed.</p>
</>;

export const LiveTablePart: FC = () => <>
  <PartStory/>
  <AcceptanceExamples/>
  <LiveExhibit>
    {opening}
    <LiveTableBuild/>
    <p className="paragraph">The lookbacks nearest the top change most. A new trade always lands in “this minute”, and
      an old one leaves it, while the session only grows.</p>
    <LiveTableListings/>
  </LiveExhibit>
  <TraderPreview/>
</>;
