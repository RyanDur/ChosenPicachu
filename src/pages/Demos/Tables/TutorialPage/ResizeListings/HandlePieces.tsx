import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import sharesSource from '@components/DragSortableTable/model/shares.ts?sample';
import columnResizesSource from '@components/DragSortableTable/model/columnResizes.ts?sample';
import modifierKeysSource from '@components/modifierKeys.ts?sample';
import reportSource from '@components/DragSortableTable/model/report.ts?sample';

export const HandlePieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(sharesSource, 'const grippedAt = '), lines.blank,
      ...carve.unit(columnResizesSource, 'const gripFor = '), lines.blank,
      ...carve.unit(columnResizesSource, 'const heldByAnother = '), lines.blank,
      ...carve.unit(columnResizesSource, 'const grip = '), lines.blank,
      ...carve.unit(sharesSource, 'const sought = '), lines.blank,
      ...carve.unit(columnResizesSource, 'const gripOf = '), lines.blank,
      ...carve.unit(columnResizesSource, 'const dragHandle = ')
    ]}/></code></pre>
    <PieceNote when={'grippedAt and grip run once for each press. sought and dragHandle run on every move of the ' +
      'pointer.'}>The handle, held by a pointer. <code
        className="monospaced">ResizableColumns</code> is the shares, the floors, the resize under way and the last
      report, and those are all <code className="monospaced">gripFor</code>, <code
        className="monospaced">heldByAnother</code>, <code className="monospaced">grip</code>, <code
        className="monospaced">gripOf</code> and <code className="monospaced">dragHandle</code> can
      read. <code className="monospaced">grippedAt</code> notes where the pointer went down and how many pixels one
      share is: <code className="monospaced">tableWidth</code> over 100. <code
        className="monospaced">gripFor</code> keeps that, the pointer’s id, and the shares as they were, <code
        className="monospaced">began</code>. <code className="monospaced">sought</code> turns the pointer’s distance
      from where it went down into shares, and <code className="monospaced">dragHandle</code> trades that whole
      distance from <code className="monospaced">began</code>. Every move starts again from there. So when a floor
      stops the column and the pointer goes on, the column waits until the pointer comes back to that place, and a
      drag that returns to where it started leaves the widths as they were. The id is for a second finger: <code
        className="monospaced">heldByAnother</code> turns its press away, and <code
        className="monospaced">gripOf</code> finds no grip for its moves.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(sharesSource, 'const step = 2;', 'const step = 2;'), lines.blank,
      ...carve.unit(sharesSource, 'const arrowTrades'), lines.blank,
      ...carve.unit(modifierKeysSource, 'const isBrowserShortcut = '), lines.blank,
      ...carve.unit(sharesSource, 'const resizeArrows = '), lines.blank,
      ...carve.unit(sharesSource, 'const resizeArrowLifted = ')
    ]}/></code></pre>
    <PieceNote when="Runs on each arrow key, and when it comes up.">The handle, by keyboard. The right arrow trades
      two shares toward the column and the left arrow two away. An arrow pressed with Alt, Control or Command is a
      shortcut of the browser’s. <code className="monospaced">isBrowserShortcut</code> says so, and the handle leaves
      the key alone. <code className="monospaced">stopPropagation</code> keeps the key from reaching the header, where
      the same arrows move the column. <code className="monospaced">resizeArrowLifted</code> tells the table when the
      key comes up, which is when a keyed resize ends.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(columnResizesSource, 'const endColumnResize = '), lines.blank,
      ...carve.between(reportSource, 'const move = (', 'shares.wholePercent(share)}%`,'), lines.blank,
      ...carve.unit(sharesSource, 'const withoutFloatNoise = '), lines.blank,
      ...carve.unit(sharesSource, 'const wholePercent = '), lines.blank,
      ...carve.unit(columnResizesSource, 'const startedAt = '), lines.blank,
      ...carve.unit(columnResizesSource, 'const namedShare = '), lines.blank,
      ...carve.unit(sharesSource, 'const resizeLabel = ')
    ]}/></code></pre>
    <PieceNote when={'endColumnResize runs when the handle is let go, the key comes up, or the focus leaves. resizeLabel ' +
      'runs each time the handle’s name is written.'}>When a resize ends. <code
        className="monospaced">endColumnResize</code> compares the share the column has now with the one it started
      from, as whole percents. If they differ it writes a report, such as “vwap resized to 19%”, into the same output
      element as the other reports. That sentence is the case <code className="monospaced">unions.caseOf</code> runs
      when the report is about a share. <code className="monospaced">resizeLabel</code> is the handle’s name, which
      gives the column and its share once it has one: “resize vwap, 19%”. While a resize is under way <code
        className="monospaced">namedShare</code> answers with the share it started from, so the name of the button in
      focus does not change at every step.</PieceNote>
  </li>
</>;
