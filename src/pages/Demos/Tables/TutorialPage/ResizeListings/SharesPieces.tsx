import {FC, ReactNode} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {World} from '@pages/Demos/readerSettings';
import measuresSource from '@components/DragSortableTable/model/measures.ts?sample';
import heldWidthsSource from '@components/DragSortableTable/model/heldWidths.ts?sample';
import frameResizeHandleSource from '../../frame/vanilla/tableBehavior/resizeHandle.ts?sample';

const awakenSource = {react: heldWidthsSource, vanilla: frameResizeHandleSource};

const awakenCalled: Record<World, ReactNode> = {
  react: <>A handle dispatches <code className="monospaced">awoken</code>, and the store answers
    with <code className="monospaced">awaken</code>.</>,
  vanilla: <><code className="monospaced">awaken</code> is what a handle calls.</>
};

const awakenTiming = 'Runs each time the trader focuses or presses a handle, and on every arrow key.';

const widthsTiming =
  'The answer is kept the first time the trader focuses or presses a handle while the store has no shares.';

const sizesReported: Record<World, ReactNode> = {
  react: <>Each part reports its size on its own, so <code className="monospaced">complete</code> answers only once
    every header has reported, and <code className="monospaced">tableWidth</code> adds up the headers’
    widths from there.</>,
  vanilla: <>The script measures every header at once, so <code className="monospaced">complete</code> answers
    the first time it measures the table shown, and <code className="monospaced">tableWidth</code> adds up the
    headers’ widths from there.</>
};

export const SharesPieces: FC = () => {
  const {world} = useControls();
  return <>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(measuresSource, 'const reportedBy = '), lines.blank,
        ...carve.unit(measuresSource, 'const complete = '), lines.blank,
        ...carve.unit(measuresSource, 'const headerWidth = '), lines.blank,
        ...carve.unit(measuresSource, 'const totalWidth = '), lines.blank,
        ...carve.unit(measuresSource, 'const tableWidth = '), lines.blank,
        ...carve.unit(measuresSource, 'const widths = ')
      ]}/></code></pre>
      <PieceNote when={widthsTiming}>The first measurement as
        shares. <code className="monospaced">widths</code> turns each header’s width into a share: a percentage of all
        of them together. Until the store has shares, from here or from a link that carries them, the widths are the
        style sheet’s, and the script knows none of them. A share still fits when the window changes size. Widths in
        pixels would no longer add up to the table. {sizesReported[world]}</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(heldWidthsSource, 'const measure = '), lines.blank,
        ...carve.unit(awakenSource[world], 'const awaken = ')
      ]}/></code></pre>
      <PieceNote when={awakenTiming}>Keeps the
        measurement. <code className="monospaced">measure</code> puts the shares and the floors, how narrow each
        column may go, into the table’s own small store, the one that holds a drag. <code
        className="monospaced">State</code> is the type of whatever state <code className="monospaced">measure</code> is
        given. <code className="monospaced">{'<State extends HeldWidths>'}</code> says that state must hold the floors
        and may hold the shares, so those are all <code className="monospaced">measure</code> can read. It answers with
        a copy that holds the new ones, and the rest as it came. {awakenCalled[world]} When the store already has shares
        it keeps them and takes only the new floors, so a second press does not measure over the widths the trader has
        set.</PieceNote>
    </li>
  </>;
};
