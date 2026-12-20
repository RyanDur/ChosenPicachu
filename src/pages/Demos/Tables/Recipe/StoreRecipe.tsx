import {FC} from 'react';
import {carve, Codes, lines, Reveal, Says, Snippet, Step, StepHeading, Steps, Stories, Story, Tell, Want, Words} from '../../Recipe';
import {useControls} from '../../Controls';
import {Term} from './Term';
import stateSource from '@components/DragSortableTable/model/table-state.ts?sample';
import arrangementSource from '@components/DragSortableTable/model/arrangement.ts?sample';
import actionsSource from '@components/DragSortableTable/model/actions.ts?sample';
import reducerSource from '@components/DragSortableTable/model/reducer.ts?sample';
import storeSource from '@components/store/store.ts?sample';
import slicesSource from '@components/store/slices.ts?sample';
import useTableReadSource from '@components/DragSortableTable/useTableRead.ts?sample';
import readsSource from '@components/DragSortableTable/model/reads.ts?sample';
import elementSource from '@components/DragSortableTable/useDragSortable.ts?sample';
import marketSliceSource from '@pages/Demos/Market/marketSlice.ts?sample';
import headerSource from '@components/DragSortableTable/DraggableColumn.tsx?sample';
import buildSource from '../Frame/Vanilla/Eager.ts?sample';
import bootSource from '../Frame/Vanilla/ordering/orderingBoot.ts?sample';
import {livingStories} from '../living-stories';
import {tableParts} from '../part-pages';
import {buildRegion} from './build-region';
import '../../Recipe/Recipe.css';
import {dials} from '../../ReaderSettings';

const OneState: FC = () => {
  const {world} = useControls();
  return <Step>
    <StepHeading title="Two states, two stores"/>
    <Words>
      <Want>A live table is state before it is pixels, and two worlds have to agree on what that state is before either
        can render it.</Want>
      <Says>The page’s state is the trades it holds, the candles the charts have asked for, and the arrangement
        it shows the trades in: the columns and the rows, each in the order they stand, and the sort while one
        holds.</Says>
      <Says>A table’s state is only what the trader does to it: what the pointer is carrying, the widths once
        measured, and in React the traces a move leaves. Never the data, and never the order the page keeps, though
        a held column carries an order in hand.</Says>
      <Says>The charts and the tables read the page’s store. Every part inside a table reads the table’s
        own.</Says>
    </Words>
    <Reveal>
      <Says>The seam between the worlds is exactly here: the store is identical, and what differs is who
        subscribes. That is the last step of this story.</Says>
      {dials.world(world, {
        react: () => <>
          <Says>The page’s <Term word="provider">provider</Term>, Trading, creates its store once, with the exchange
            as its middleware, and subscribes to it. The charts and the tables below the provider read the same trades
            and the same arrangement.</Says>
          <Says>A <Term word="hook">hook</Term> builds the page’s store with the exchange. Its
            one <Term word="effect">effect</Term> asks for the feed once React has taken over the page that was built
            ahead of time, and lets the feed go when the reader leaves. A trade that arrived any sooner would make React
            start that first draw again.</Says>
          <Says><code className="monospaced">useDragSortable</code> creates the table’s own store once, empty, and every
            part inside <code className="monospaced">DragSortable</code>,
            the provider, reads and writes through that one.</Says>
        </>,
        vanilla: () => <Says>The page and the table split the stores as React does. The page, in orderingBoot.ts,
          builds the trades and the arrangement in one store with the same exchange as middleware, and
          gives <code className="monospaced">dragSortable</code> two functions that read its columns and
          rows. <code className="monospaced">dragSortable</code> keeps only the hand, empty, as a store of its own.
          Its listeners dispatch the drag, the widths and the moves to the hand, and raise on the table whatever changes
          the order.</Says>
      })}
      <Codes>
        <Snippet label="TS" lines={[
          ...carve.unit(marketSliceSource, 'export type MarketState'), lines.blank,
          ...carve.unit(stateSource, 'export type TableState'), lines.blank,
          ...carve.unit(storeSource, 'export type Store'),
          lines.aside('// a value, a dispatch, a subscribe; the whole store, and the page only names its state')
        ]}/>
        {world === 'vanilla' && <Snippet label="TS" lines={[
          ...carve.unit(buildSource, 'export const dragSortable = '), lines.blank,
          ...carve.between(bootSource, 'const market = marketStore(', 'market.dispatch(marketActions.feedRequested());')
        ]}/>}
      </Codes>
    </Reveal>
  </Step>;
};

const ActionsAreData: FC = () =>
  <Step>
    <StepHeading title="The table’s actions, and the reducers that take them"/>
    <Words>
      <Says>columnMoved carries
        the column and where it landed. rowMoved carries the row, where it landed and the standing it left, the rows’
        order as shown, ranked while a sort holds.
        columnMovedBeside carries the neighbor and the widths.</Says>
      <Says>A creator named for the verb makes the record.</Says>
    </Words>
    <Reveal>
      <Says>A <Term word="slice">slice</Term> is a reducer with the state it starts from, and a store starts from its
        slice’s beginning, so nobody names an initial state.</Says>
      <Says>The page’s state has three parts, the trades, the candles and the arrangement, and its slice’s
        reduce hands each part to its own reducer, which sees only that part.</Says>
      <Says>The arrangement’s reducer handles what a drag and the menu decided: a column moved to a position, a row
        moved in the standing it was shown, a sort chosen or cleared, keys that arrived, and an order given whole, from
        the address. A moved row ends the sort first, so the ranked order becomes the real one and the move lands in
        it.</Says>
      <Says>The table’s reducer is four small reducers combined, one per concern: motion, widths, dragging and
        sorting. Each answers only the actions it cares about and returns the state untouched for the rest.</Says>
      <Says>Each case passes the state and the facts to one verb of the table’s own, the way a move passes its
        neighbors a shove and the thing that moved a <Term word="settle">settle</Term>.</Says>
      <Says>The traces a move leaves are measured from the order the page showed, which is carried in the action.
        While a column is in hand, the table also keeps an order of its own, the order in hand, and motion moves it
        at each crossing. If the page’s order changes in a way the drag didn’t cause, as when the reader goes Back
        while holding a column, the table lets the column go and nothing lands. The React build reads where a dragged
        column lands from the order in hand. The vanilla build reads it from the order the columns stand in on the
        page when the pointer is let go. In both builds, an arrow key lands its column at once, one place
        along.</Says>
      <Says>The drag is a key on the same state, absent from a table that never lifts. Dragging lifts it, follows the
        pointer while it drifts, and drops it.</Says>
      <Says>The parts hold no state and compose no reducers: they ask the store, and they dispatch to it.</Says>
      <Says>The table is never given the trades. The page projects them into rows, a key and the value under each
        column, ranked by the sort while one holds, and passes that projection to the table’s behavior in the order it
        should stand.</Says>
      <Says>What the table shows is what it was given, and what the trader does to it comes back as an event.</Says>
      <Codes>
        <Snippet label="TS" lines={[
          ...carve.between(arrangementSource, 'export type ArrangementAction', 'readonly keys: readonly string[]}'), lines.blank,
          ...carve.unit(arrangementSource, 'const columnMoved'), lines.blank,
          ...carve.unit(actionsSource, 'const columnMovedBeside = '),
          lines.aside('// the record says what happened; the creator is named for the verb')
        ]}/>
        <Snippet label="TS" lines={[
          ...carve.unit(slicesSource, 'export type Slice'), lines.blank,
          ...carve.unit(arrangementSource, 'const answering = '), lines.blank,
          ...carve.unit(reducerSource, 'export const tableReducer'),
          lines.aside('// a slice is a reducer and the state it starts with; the arrangement handles the drag and the menu; four table reducers match the type in turn')
        ]}/>
      </Codes>
    </Reveal>
  </Step>;

const NamedReads: FC = () => {
  const {world} = useControls();
  return <Step>
    <StepHeading title="Each question has a named read"/>
    <Words>
      <Want>A component should ask for what it means, not search the state to find it.</Want>
      <Says>Each question is a named <Term word="read">read</Term>: columnNamed, positionOfRow, columnTravels,
        neighborOfColumn. The name carries the question, and the state’s shape is known in one
        file.</Says>
    </Words>
    <Reveal>
      {dials.world(world, {
        react: () => <>
          <Says>A header passes a read to useTableRead and gets the answer for the current state. When the
            state changes, it asks again.</Says>
          <Says>Anything a component would derive from state is a read instead, so the component holds no
            arithmetic over the store.</Says>
        </>,
        vanilla: () => <Says>The table reads the order and the standing from the page’s store, through the two
          functions it was
          given, at the moment it needs an answer, so a listener never keeps a stale copy of either.</Says>
      })}
      <Codes>
        <Snippet label="TS" lines={[
          ...carve.unit(useTableReadSource, 'export const useTableRead'), lines.blank,
          ...carve.unit(readsSource, 'const columnNamed'), lines.blank,
          ...carve.unit(readsSource, 'const positionOfRow'), lines.blank,
          ...carve.unit(readsSource, 'const columnTravels'),
          lines.aside('// the question is the name; the state stays in one file')
        ]}/>
        {dials.world(world, {
          react: () => <Snippet label="TS" lines={[
            ...carve.between(headerSource, 'const {sorted, data} = useTableRead(tableReads.columnNamed', 'const carried = useTableRead(tableReads.columnHeld'), lines.blank,
            ...carve.between(headerSource, 'const travels = useTableRead(tableReads.columnTravels', 'const travels = useTableRead(tableReads.columnTravels')
          ]}/>,
          vanilla: () => undefined
        })}
      </Codes>
    </Reveal>
  </Step>;
};

const WhoSubscribes: FC = () => {
  const {world} = useControls();
  return <Step>
    <StepHeading title="Who subscribes"/>
    <Words>
      <Want>The page must follow the state, and each world has its own way to follow.</Want>
      <Says>The store gives out one subscribe and never learns who took it.</Says>
      <Says>A listener is told the state before the change, given a way to read the state now, given the dispatch,
        and told the action that made the change.</Says>
      <Says>React subscribes a component and ignores all four. The vanilla page subscribes a listener that
        calls <Term word="reconcile">reconcile</Term>, the function the vanilla build returned, with the columns as they
        stood before the change, so the table follows the order the page now holds.</Says>
      {world === 'vanilla' && <Says><code className="monospaced">dragSortable</code> subscribes once itself, to its own
        hand.</Says>}
      <Says>A listener that mirrored the state to a backend would read the action and know exactly what to send.</Says>
    </Words>
    <Reveal>
      {dials.world(world, {
        react: () => <>
          <Says>The page’s provider and <code className="monospaced">useDragSortable</code> each subscribe through
            useSyncExternalStore, React’s hook for reading a store kept outside React.</Says>
          <Says>So a trade or a move re-renders the page’s rows, and a drag re-renders the carried cells’ traces. The
            markup renders through the new state, and React reconciles the page’s elements, moving only the ones whose
            place changed.</Says>
          <Says>The table raises what the trader did as an event, onColumnMoved, onRowMoved or onSorted, and the page
            dispatches it.</Says>
          <Says>When a move ends somewhere new, the table also raises onColumnLanded, and the page writes the new order
            into the address rather than dispatching it.</Says>
          <Says><code className="monospaced">useDragSortable</code> also lets a held column go when the page’s order
            changes under it, as on a Back, so nothing lands.</Says>
          <Says>You never touch the page’s elements yourself. You only dispatch what happened.</Says>
        </>,
        vanilla: () => <>
          <Says>The page subscribes to the store, and listens to what the table raises.</Says>
          <Says>Three listeners dispatch what the trader did into the arrangement, one each
            for <code className="monospaced">column-moved</code>, <code
            className="monospaced">row-moved</code> and <code className="monospaced">sorted</code>. One subscription
            calls <code className="monospaced">reconcile</code> whenever the store changes, and <code
            className="monospaced">reconcile</code> moves the real cells, touching only the ones whose place
            changed.</Says>
          <Says>More listeners carry the trader’s choices across the frame’s edge. For the column order, one hears the
            order the page outside the frame gives, applies it and says it’s ready. Another hears <code
            className="monospaced">column-landed</code> and posts the new order out, so the outer page can write it
            into the address. The row order, the sort and the widths have listeners of their own.</Says>
          <Says>A listener on the hand, which the code names dress, adds and removes the carried cells’ classes and
            custom properties, sets the widths, writes the move report, and tells the page what the table holds.</Says>
          <Says>The store gives every listener the state before the change and a way to read the state now. The page’s
            listener uses the state before the change, the columns as they stood, and keeps nothing of its own.</Says>
        </>
      })}
      <Codes>
        {dials.world(world, {
          react: () => <Snippet label="TS" lines={[
            ...carve.unit(elementSource, 'export const useDragSortable')
          ]}/>,
          vanilla: () => <Snippet label="TS" lines={[
            ...carve.between(buildSource, 'hand.subscribe(', 'hand.subscribe('), lines.blank,
            ...carve.between(bootSource, "table.addEventListener('column-moved'", 'market.subscribe(previous =>')
          ]}/>
        })}
      </Codes>
    </Reveal>
  </Step>;
};

const StoreStory: FC = () =>
  <Story titleId={livingStories.titleIdOf(livingStories.ids.store)} open
    can="A table the trader can rearrange keeps a store of its own"
    soThat="the page owns the order it shows, and the table holds only what the trader does to it, in both worlds">
    <Tell>Part 5’s store holds the trades and the order the page shows them in, and the table on this page only shows
      the numbers. From part 6 on, the trader can move things, so the table there keeps a second, smaller store of its
      own, for what the trader does to it. The samples of the table’s own store below come from those later
      parts.</Tell>
    <Tell>Both builds call the table’s store the hand. It holds the drag and the widths once measured. The React
      build keeps the traces a move leaves in it too; the vanilla build writes those traces onto the cells as classes.
      Each table from part 6 on has one. The store holds only what the trader does to the table, and the table raises
      what the trader did back to the page.</Tell>
    <Tell>The stores are the same objects in both worlds. Only the subscriber differs.</Tell>
    <Steps>
      <OneState/>
      <ActionsAreData/>
      <NamedReads/>
      <WhoSubscribes/>
    </Steps>
  </Story>;

export const StoreRecipe: FC = () =>
  <section aria-label={buildRegion.named(tableParts.told('the-live-table-and-the-store').name)} className="build-steps">
    <Stories><StoreStory/></Stories>
  </section>;
