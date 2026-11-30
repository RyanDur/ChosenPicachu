import {FC} from 'react';
import {carve, Codes, lines, Reveal, Sample, Says, Snippet, Step, StepHeading, Want, Words} from '../../../Recipe';
import {useControls} from '../../../Controls';
import {Term} from '../Term';
import {sources} from './sources';
import {elidedHeaders} from '../elidedHeaders';

export const OrderInState: FC<{tableSource: Sample; buildSource: Sample}> = ({tableSource, buildSource}) => {
  const {world} = useControls();
  return <Step>
    <StepHeading title="Keep the order in state, not in the data"/>
    <Words>
      <Want>Every story runs against the stream: a reorder that rewrote the data would lose to the next trade, so order
        and data must never fight.</Want>
      <Says>So the order is the page’s state, held beside the data and never inside it; a trade rewrites a row’s values
        and never touches the order.
        The table shows what it is given, and what the trader does to it comes back as an event
        the page handles. The open
        question is how each world makes the page follow a value: React renders the markup
        through it; a vanilla script has to <Term word="reconcile">reconcile</Term> the DOM against
        it by hand.</Says>
    </Words>
    <Reveal>
      {world === 'react'
        ? <Says>Columns arrive in whatever order the fold produced. The page holds them in the order they stand and
          passes them to <code className="monospaced">useDragSortable</code> with the rows. The page writes
          its header cells once, in any order it likes, and the header row places them by the columns as they stand;
          each row places its cells the same way. A moved column is an event the page
          dispatches into its own order. A reorder never touches the data, and nothing reads the
          markup back: the same key finds its new place and React moves the real nodes.</Says>
        : <Says>The columns stand in the order the page holds: <code className="monospaced">dragSortable</code> reads
          them through a function boot gave it, so the order is always the page’s as it stands. Every time the page’s
          store changes, the page calls <code className="monospaced">reconcile</code>, so a reorder never touches the
          data: each row keeps its cells, and <code className="monospaced">insertBefore</code> moves a cell only when its
          column’s place changed.</Says>}
      {world === 'react'
        ? <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(sources.arrangement, 'export type Arrangement')
          ]}/>
          <Snippet label="TS" lines={[
            ...carve.between(tableSource, 'const sortable = useDragSortable(', 'const sortable = useDragSortable(')
          ]}/>
          <Snippet label="HTML" lines={[
            ...elidedHeaders(carve.between(tableSource, '<Headers onColumnMoved', '</Headers>'))
          ]}/>
          <Snippet label="TS" lines={[
            ...carve.unit(sources.headers, 'export const Headers'), lines.blank,
            ...carve.unit(sources.row, 'export const Row'), lines.blank,
            ...carve.unit(sources.placing, 'export const placed')
          ]}/>
        </Codes>
        : <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(sources.arrangement, 'export type Arrangement'), lines.blank,
            ...carve.between(buildSource, 'order: () => columns().map', 'standing: () => rows().map'), lines.blank,
            ...carve.elided(carve.unit(sources.boot, 'const fed = '), "table.addEventListener('row-moved'",
              "table.addEventListener('sorted'", "// … a row's branch")
          ]}/>
          <Snippet label="TS" lines={[
            ...carve.unit(sources.frameColumns, 'const reconcileColumns = '),
            lines.aside('// the same cell, its new place: the reconcile moves the node, not a copy')
          ]}/>
        </Codes>}
    </Reveal>
  </Step>;
};
